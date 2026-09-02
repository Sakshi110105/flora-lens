import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function WebXRAR({ plant, onExit }) {
  const containerRef = useRef(null);
  const overlayRef = useRef(null);
  const cardRef = useRef(null);
  const [locked, setLocked] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Move your phone to find a surface, then tap");

  useEffect(() => {
    let renderer, scene, camera, reticle, hitTestSource, hitTestSourceRequested = false;
    let anchorObject = null;
    let session = null;
    let xrRefSpace = null;

    const init = async () => {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera();

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.xr.enabled = true;
      containerRef.current.appendChild(renderer.domElement);

      // Reticle: shows where a surface has been detected, before locking
      const ringGeo = new THREE.RingGeometry(0.05, 0.07, 32).rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x4fd672 });
      reticle = new THREE.Mesh(ringGeo, ringMat);
      reticle.matrixAutoUpdate = false;
      reticle.visible = false;
      scene.add(reticle);

      const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
      scene.add(light);

      session = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ["hit-test"],
        optionalFeatures: ["dom-overlay", "anchors"],
        domOverlay: { root: overlayRef.current },
      });

      renderer.xr.setReferenceSpaceType("local");
      await renderer.xr.setSession(session);

      xrRefSpace = renderer.xr.getReferenceSpace();

      session.addEventListener("end", () => {
        onExit();
      });

      session.addEventListener("select", () => {
        if (reticle.visible && !anchorObject) {
          anchorObject = new THREE.Object3D();
          anchorObject.matrix.copy(reticle.matrix);
          anchorObject.matrixAutoUpdate = false;
          scene.add(anchorObject);
          reticle.visible = false;
          setLocked(true);
          setStatusMsg("");
        }
      });

      renderer.setAnimationLoop((timestamp, frame) => {
        if (frame) {
          const referenceSpace = renderer.xr.getReferenceSpace();
          const xrCamera = renderer.xr.getCamera(camera);

          if (!hitTestSourceRequested) {
            session.requestReferenceSpace("viewer").then((viewerSpace) => {
              session.requestHitTestSource({ space: viewerSpace }).then((source) => {
                hitTestSource = source;
              });
            });
            hitTestSourceRequested = true;
          }

          if (hitTestSource && !anchorObject) {
            const hitResults = frame.getHitTestResults(hitTestSource);
            if (hitResults.length > 0) {
              const hit = hitResults[0];
              const pose = hit.getPose(referenceSpace);
              reticle.visible = true;
              reticle.matrix.fromArray(pose.transform.matrix);
            } else {
              reticle.visible = false;
            }
          }

          // Project the locked anchor into 2D screen space so the HTML
          // card can be positioned over it (dom-overlay pattern)
          if (anchorObject && cardRef.current) {
            const pos = new THREE.Vector3();
            pos.setFromMatrixPosition(anchorObject.matrix);
            const projected = pos.clone().project(xrCamera);

            if (projected.z < 1) {
              const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
              const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
              cardRef.current.style.display = "block";
              cardRef.current.style.left = `${x}px`;
              cardRef.current.style.top = `${y}px`;
            } else {
              cardRef.current.style.display = "none";
            }
          }

          renderer.render(scene, xrCamera);
        }
      });
    };

    init().catch((err) => {
      console.error("WebXR AR failed to start:", err);
      onExit(true); // signal fallback needed
    });

    return () => {
      if (session) session.end().catch(() => {});
      if (renderer) renderer.setAnimationLoop(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={containerRef} className="webxr-container">
      <div ref={overlayRef} className="webxr-overlay">
        <button className="ar-exit-button" onClick={() => onExit()}>✕</button>

        {!locked && statusMsg && (
          <div className="webxr-status">{statusMsg}</div>
        )}

        <div ref={cardRef} className="ar-info-card webxr-card" style={{ display: "none" }}>
          <div className="ar-info-card-header">
            <span className="ar-badge">🌿 AR Scan</span>
          </div>
          <h3>{plant?.name || "Unknown Plant"}</h3>
          <p className="ar-scientific">{plant?.scientificName}</p>
          <div className="ar-info-rows">
            <div><span>🛡️ Conservation</span><strong>{plant?.conservation || "Not evaluated"}</strong></div>
            <div><span>🌍 Status</span><strong>{plant?.status || "Unknown"}</strong></div>
            {plant?.taxonomy?.family && (
              <div><span>🔬 Family</span><strong>{plant.taxonomy.family}</strong></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}