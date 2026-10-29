import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
    ContactShadows,
    Html,
    useAnimations,
    useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'

import type { ReferenceResponse } from '../types/exercise.types'

interface BodyExplorerModelProps {
    bodyParts: ReferenceResponse[]
    selectedBodyPartId: string | null
    onSelectBodyPart: (bodyPartId: string) => void
    view: 'front' | 'back'
}

const BODY_PART_POSITIONS: Record<
    string,
    [number, number, number]
> = {
    chest: [-0.06, 1.18, 0],
    core: [0, 1.0, 0],
    back: [0, 1.30, 0],

    shoulders: [0.14, 1.27, 0],

    arms: [0.62, 1.28, 0.05],
    biceps: [0.17, 1.13, 0],
    triceps: [-0.16, 1.13, 0],
    forearms: [-0.19, 0.98, 0.05],

    legs: [0, 0.72, 0.12],
    quadriceps: [0.09, 0.73, 0],
    hamstrings: [-0.1, 0.65, 0],
    glutes: [0.09, 0.8, 0],
    calves: [0.1, 0.25, 0],
}

const FRONT_BODY_PARTS = new Set([
    'shoulders',
    'chest',
    'core',
    'arms',
    'biceps',
    'forearms',
    'legs',
    'quadriceps',
])

const BACK_BODY_PARTS = new Set([
    'back',
    'core',
    'arms',
    'triceps',
    'legs',
    'hamstrings',
    'glutes',
    'calves',
])

function normalizeBodyPartName(name: string) {
    return name
        .trim()
        .toLowerCase()
        .replace(/[-_]/g, ' ')
}

function isVisibleForView(
    bodyPartName: string,
    view: 'front' | 'back',
) {
    const normalizedName =
        normalizeBodyPartName(bodyPartName)

    if (view === 'front') {
        return FRONT_BODY_PARTS.has(
            normalizedName,
        )
    }

    return BACK_BODY_PARTS.has(
        normalizedName,
    )
}

function getPosition(
    bodyPartName: string,
): [number, number, number] {
    const normalizedName =
        normalizeBodyPartName(bodyPartName)

    return (
        BODY_PART_POSITIONS[normalizedName] ??
        [0, 1.2, 0.18]
    )
}

function BodyModel({
                       bodyParts,
                       selectedBodyPartId,
                       onSelectBodyPart,
                       view,
                   }: BodyExplorerModelProps) {
    const character = useGLTF(
        '/models/FormLabCharacter.glb',
    )

    const animationSource = useGLTF(
        '/animations/standing_animation.glb',
    )

    const modelRef = useRef<THREE.Group>(null)

    const targetRotationY =
        view === 'front'
            ? 0
            : Math.PI

    useFrame(() => {
        if (!modelRef.current) {
            return
        }

        const currentRotation =
            modelRef.current.rotation.y

        let delta =
            targetRotationY - currentRotation

        delta = Math.atan2(
            Math.sin(delta),
            Math.cos(delta),
        )

        modelRef.current.rotation.y +=
            delta * 0.12
    })

    const { actions, mixer } = useAnimations(
        animationSource.animations,
        modelRef,
    )

    useEffect(() => {
        character.scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.castShadow = true
                object.receiveShadow = true
            }
        })
    }, [character.scene])

    // Play standing animation
    useEffect(() => {
        const action =
            actions['standing_animation']

        if (!action) {
            console.warn(
                'standing_animation was not found.',
                Object.keys(actions),
            )

            return
        }

        action.reset()

        action.setLoop(
            THREE.LoopOnce,
            1,
        )

        action.clampWhenFinished = true

        action.play()

        mixer.update(0)

        return () => {
            action.stop()
        }
    }, [actions, mixer])

    return (
        <group
            ref={modelRef}
            position={[0, -1.00, -0.25]}
        >
            <primitive
                object={character.scene}
                dispose={null}
            />

            {bodyParts.map((bodyPart) => {
                const visible =
                    isVisibleForView(
                        bodyPart.name,
                        view,
                    )

                if (!visible) {
                    return null
                }

                const position =
                    getPosition(bodyPart.name)

                const selected =
                    selectedBodyPartId ===
                    bodyPart.id

                return (
                    <Html
                        key={bodyPart.id}
                        position={position}
                        center
                        distanceFactor={2.0}
                        zIndexRange={[10, 20]}
                    >
                        <button
                            type="button"
                            className={`body-explorer-3d-point ${
                                selected
                                    ? 'body-explorer-3d-point-selected'
                                    : ''
                            }`}
                            onClick={() =>
                                onSelectBodyPart(bodyPart.id)
                            }
                            title={bodyPart.name}
                        >
                            <span/>
                            <small>{bodyPart.name}</small>
                        </button>
                    </Html>
                )
            })}
        </group>
    )
}

export function BodyExplorerModel(
    props: BodyExplorerModelProps,
) {
    return (
        <Canvas
            shadows
            camera={{
                position: [0, 0.7, 2.8],
                fov: 33,
                near: 0.1,
                far: 100,
            }}
            dpr={[1, 2]}
        >
            <ambientLight intensity={1.5}/>

            <directionalLight
                position={[2, 4, 3]}
                intensity={2}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
            />

            <directionalLight
                position={[-2, 2, -2]}
                intensity={1}
            />

            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -1.00, 0]}
                receiveShadow
            >
                <planeGeometry args={[10, 10]}/>
                <meshStandardMaterial
                    color="#181818"
                    roughness={0.8}
                />
            </mesh>

            <ContactShadows
                position={[0, -1.00, 0]}
                opacity={0.45}
                scale={4}
                blur={2}
                far={2}
            />

            <BodyModel {...props} />
        </Canvas>
    )
}

useGLTF.preload(
    '/models/FormLabCharacter.glb',
)

useGLTF.preload(
    '/animations/standing_animation.glb',
)