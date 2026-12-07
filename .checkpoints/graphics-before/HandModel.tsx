import { useMemo, useRef, useEffect } from 'react';
import { Billboard, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Group, Mesh, MeshPhysicalMaterial, Vector3, Quaternion, Object3D, Euler, MathUtils } from 'three';
import { handConfig, pointer, runtime, sceneMotion } from '../../config/scene';

const axis = new Vector3(0, 0, 1),
  tmpQuaternion = new Quaternion(),
  wristQuaternion = new Quaternion(),
  wristEuler = new Euler();

export function HandModel() {
  const { scene } = useGLTF(handConfig.path);
  const group = useRef<Group>(null!);
  const { model, material, bones } = useMemo(() => {
    const model = clone(scene);
    const material = new MeshPhysicalMaterial({
      color: '#b9a9d3',
      metalness: 0.28,
      roughness: 0.32,
      clearcoat: 0.65,
      clearcoatRoughness: 0.23,
      envMapIntensity: 1.15,
    });
    model.traverse((o) => {
      if (o instanceof Mesh) {
        o.material = material;
        o.geometry = o.geometry.clone();
        const positions = o.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          const y = positions.getY(i);
          if (y > 0.043) {
            positions.setY(i, y + Math.pow((y - 0.043) / 0.035, 1.3) * 0.16);
          }
        }
        o.geometry.computeVertexNormals();
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    model.updateMatrixWorld(true);
    // WebXR joints are flat siblings. Attach chains while preserving their bind transforms.
    const bones: { bone: Object3D; base: Quaternion }[] = [];
    for (const [finger, curl] of Object.entries(handConfig.curl)) {
      const chain = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(
        (part) => model.getObjectByName(`${finger}-finger-${part}`)!,
      );
      for (let i = 1; i < chain.length; i++) chain[i - 1].attach(chain[i]);
      for (let i = 0; i < 3; i++) {
        const bone = chain[i];
        bone.updateWorldMatrix(true, false);
        const q = bone.getWorldQuaternion(new Quaternion());
        const localAxis = axis.clone().applyQuaternion(q.invert());
        bone.quaternion.multiply(new Quaternion().setFromAxisAngle(localAxis, curl * (i === 0 ? 0.7 : 0.85)));
        model.updateMatrixWorld(true);
        bones.push({ bone, base: bone.quaternion.clone() });
      }
    }
    return { model, material, bones };
  }, [scene]);

  useEffect(
    () => () => {
      material.dispose();
      model.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
    },
    [material, model],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05),
      still = runtime.reduced || runtime.paused,
      t = still ? 0 : state.clock.elapsedTime,
      px = still ? 0 : pointer.x,
      py = still ? 0 : pointer.y;
    const mv = sceneMotion.moduleView;
    group.current.position.set(
      MathUtils.damp(group.current.position.x, 0.45 + px * 0.045 + mv * 0.6, 4, d),
      -2.0 - (1 - sceneMotion.hand) * 3 - mv * 1.15 + Math.sin(t * 0.7) * 0.035,
      0.6 - mv * 0.8,
    );
    wristEuler.set(0.08 + py * 0.045, handConfig.rotation[1] + 0.18 + px * 0.085, Math.PI + 0.12 + px * 0.035);
    wristQuaternion.setFromEuler(wristEuler);
    group.current.quaternion.slerp(wristQuaternion, 1 - Math.exp(-5 * d));
    for (const { bone, base } of bones) {
      tmpQuaternion.copy(base);
      bone.quaternion.slerp(tmpQuaternion, 1 - Math.exp(-6 * d));
    }
  });

  return (
    <group ref={group} rotation={handConfig.rotation} scale={handConfig.scale}>
      <primitive object={model} />
      <group position={[0.027, -0.132, -0.01]}>
        <mesh>
          <sphereGeometry args={[0.0015, 12, 12]} />
          <meshBasicMaterial color="#f4e9ff" toneMapped={false} />
        </mesh>
        <Billboard>
          <mesh>
            <planeGeometry args={[0.016, 0.016]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              vertexShader={`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
              fragmentShader={`varying vec2 vUv;void main(){float a=pow(max(0.,1.-length(vUv-.5)*2.),3.);gl_FragColor=vec4(.75,.6,1.,a*.75);}`}
            />
          </mesh>
        </Billboard>
      </group>
    </group>
  );
}
