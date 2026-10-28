import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, OrbitControls, useGLTF } from '@react-three/drei'

function CharacterModel() {
    const { scene } = useGLTF('/models/FormLabCharacter.glb')

    return (
        <primitive
            object={scene}
            dispose={null}
        />
    )
}

function CharacterScene() {
    return (
        <>
            <ambientLight intensity={1.5} />

            <directionalLight
                position={[3, 5, 4]}
                intensity={2}
            />

            <directionalLight
                position={[-3, 3, -2]}
                intensity={1}
            />

            <Bounds
                fit
                clip
                observe
                margin={1.2}
            >
                <Suspense fallback={null}>
                    <CharacterModel />
                </Suspense>
            </Bounds>

            <OrbitControls
                makeDefault
                enablePan={false}
                minDistance={1.5}
                maxDistance={6}
            />
        </>
    )
}

export function CharacterViewer() {
    return (
        <div className="exercise-character-viewer">
            <Canvas
                camera={{
                    position: [0, 1.2, 4],
                    fov: 45,
                }}
                dpr={[1, 2]}
            >
                <CharacterScene />
            </Canvas>
        </div>
    )
}

useGLTF.preload('/models/FormLabCharacter.glb')