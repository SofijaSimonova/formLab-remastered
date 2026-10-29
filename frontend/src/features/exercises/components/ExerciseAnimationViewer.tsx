import {
    Suspense,
    useEffect,
    useMemo,
    useState,
} from 'react'
import {
    Canvas,
    useFrame,
} from '@react-three/fiber'
import {
    ContactShadows,
    OrbitControls,
    useAnimations,
    useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'

import type { ExerciseResponse } from '../types/exercise.types'

interface ExerciseAnimationViewerProps {
    exercise: ExerciseResponse
}

interface EquipmentModelProps {
    modelReference: string
    parent: THREE.Object3D
    position?: [number, number, number]
    rotation?: [number, number, number]
    scale?: [number, number, number]
}

function EquipmentModel({
                            modelReference,
                            parent,
                            position = [0, 0, 0],
                            rotation = [0, 0, 0],
                            scale = [1, 1, 1],
                        }: EquipmentModelProps) {
    const { scene } = useGLTF(
        `/equipment/${modelReference}.glb`,
    )

    const clonedScene = useMemo(
        () => scene.clone(true),
        [scene],
    )

    useEffect(() => {
        clonedScene.position.set(
            position[0],
            position[1],
            position[2],
        )

        clonedScene.rotation.set(
            rotation[0],
            rotation[1],
            rotation[2],
        )

        clonedScene.scale.set(
            scale[0],
            scale[1],
            scale[2],
        )

        clonedScene.visible = true

        clonedScene.traverse(
            (object) => {
                object.visible = true

                if (
                    object instanceof THREE.Mesh
                ) {
                    object.visible = true
                    object.frustumCulled = false
                    object.castShadow = true
                    object.receiveShadow = true
                }
            },
        )

        parent.add(clonedScene)

        parent.updateWorldMatrix(
            true,
            true,
        )

        clonedScene.updateWorldMatrix(
            true,
            true,
        )

        console.log(
            `Attached ${modelReference} to:`,
            parent.name,
        )

        console.log(
            'Local position:',
            clonedScene.position,
        )

        console.log(
            'Local rotation:',
            clonedScene.rotation,
        )

        console.log(
            'Local scale:',
            clonedScene.scale,
        )

        return () => {
            parent.remove(
                clonedScene,
            )
        }
    }, [
        clonedScene,
        modelReference,
        parent,
        position,
        rotation,
        scale,
    ])

    return null
}

interface BarbellModelProps {
    leftHand: THREE.Object3D
    rightHand: THREE.Object3D
}

const barbellLeftPosition = new THREE.Vector3()
const barbellRightPosition = new THREE.Vector3()
const barbellDirection = new THREE.Vector3()

/*
 * The barbell is placed from the two hand attachments every frame:
 * its centre sits on the midpoint between the hands and its long axis
 * points from the left hand to the right hand, so it follows the
 * animation without any hand-tuned offsets.
 */
function BarbellModel({
                          leftHand,
                          rightHand,
                      }: BarbellModelProps) {
    const { scene } = useGLTF(
        '/equipment/barbell.glb',
    )

    const { pivot, longAxis } = useMemo(() => {
        const bar = scene.clone(true)

        bar.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.frustumCulled = false
                object.castShadow = true
                object.receiveShadow = true
            }
        })

        bar.updateMatrixWorld(true)

        const box = new THREE.Box3().setFromObject(bar)
        const centre = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())

        /*
         * Centre the bar on the pivot and find its long axis from
         * the bounds, so the model's origin and orientation do not
         * matter.
         */
        bar.position.sub(centre)

        const longAxis = new THREE.Vector3()

        if (size.x >= size.y && size.x >= size.z) {
            longAxis.set(1, 0, 0)
        } else if (size.y >= size.z) {
            longAxis.set(0, 1, 0)
        } else {
            longAxis.set(0, 0, 1)
        }

        const pivot = new THREE.Group()
        pivot.add(bar)

        return { pivot, longAxis }
    }, [scene])

    useFrame(() => {
        leftHand.getWorldPosition(
            barbellLeftPosition,
        )
        rightHand.getWorldPosition(
            barbellRightPosition,
        )

        barbellDirection.subVectors(
            barbellRightPosition,
            barbellLeftPosition,
        )

        if (barbellDirection.lengthSq() < 1e-8) {
            return
        }

        pivot.quaternion.setFromUnitVectors(
            longAxis,
            barbellDirection.normalize(),
        )

        pivot.position
            .addVectors(
                barbellLeftPosition,
                barbellRightPosition,
            )
            .multiplyScalar(0.5)
    })

    return (
        <primitive
            object={pivot}
            dispose={null}
        />
    )
}

interface BenchModelProps {
    position?: [number, number, number]
    rotation?: [number, number, number]
    scale?: [number, number, number]
}

function BenchModel({
                        position = [0, 0.46465, 0.30593],
                        rotation = [0, 0, 0],
                        scale = [1, 1, 1],
                    }: BenchModelProps) {
    const { scene } = useGLTF(
        '/equipment/bench.glb',
    )

    const clonedScene = useMemo(
        () => scene.clone(true),
        [scene],
    )

    useEffect(() => {
        /*
         * Make sure every part of the bench
         * is visible and participates in shadows.
         */
        clonedScene.visible = true

        clonedScene.traverse(
            (object) => {
                object.visible = true

                if (
                    object instanceof THREE.Mesh
                ) {
                    object.visible = true
                    object.frustumCulled = false
                    object.castShadow = true
                    object.receiveShadow = true
                }
            },
        )

        console.log(
            'Bench loaded:',
            clonedScene,
        )

        console.log(
            'Bench position:',
            position,
        )

        console.log(
            'Bench rotation:',
            rotation,
        )

        console.log(
            'Bench scale:',
            scale,
        )
    }, [
        clonedScene,
        position,
        rotation,
        scale,
    ])

    return (
        <primitive
            object={clonedScene}
            position={position}
            rotation={rotation}
            scale={scale}
            dispose={null}
        />
    )
}

interface BoxModelProps {
    position?: [number, number, number]
    rotation?: [number, number, number]
    scale?: [number, number, number]
}

function BoxModel({
                      position = [0, 0, 0],
                      rotation = [0, 0, 0],
                      scale = [1, 1, 1],
                  }: BoxModelProps) {
    const { scene } = useGLTF(
        '/equipment/box.glb',
    )

    const clonedScene = useMemo(
        () => scene.clone(true),
        [scene],
    )

    useEffect(() => {
        /*
         * Make sure every part of the box
         * is visible and participates in shadows.
         */
        clonedScene.visible = true

        clonedScene.traverse(
            (object) => {
                object.visible = true

                if (
                    object instanceof THREE.Mesh
                ) {
                    object.frustumCulled = false
                    object.castShadow = true
                    object.receiveShadow = true
                }
            },
        )
    }, [clonedScene])

    return (
        <primitive
            object={clonedScene}
            position={position}
            rotation={rotation}
            scale={scale}
            dispose={null}
        />
    )
}

/*
 * The floor never sits higher than this. It was tuned for the bench press,
 * where the character lies on a bench and its lowest point is ~0.32.
 * Animations where the character reaches lower (standing, squatting, ...)
 * move the floor down to that lowest point instead - see measureFloorY.
 */
const MAX_FLOOR_Y = 0.3

/*
 * Plays the clip frame by frame (paused) and returns the lowest point the
 * character's skinned meshes reach, so the floor can sit right under the
 * feet instead of at a fixed height. Equipment is ignored on purpose.
 */
function measureFloorY(
    scene: THREE.Object3D,
    mixer: THREE.AnimationMixer,
    clip: THREE.AnimationClip,
): number {
    const skinnedMeshes: THREE.SkinnedMesh[] = []

    scene.traverse((object) => {
        if (object instanceof THREE.SkinnedMesh) {
            skinnedMeshes.push(object)
        }
    })

    const action = mixer.clipAction(clip, scene)
    action.play()
    action.paused = true

    const SAMPLES = 40
    const box = new THREE.Box3()
    let lowest = Infinity

    for (let i = 0; i <= SAMPLES; i++) {
        action.time = (clip.duration * i) / SAMPLES
        mixer.update(0)
        scene.updateMatrixWorld(true)

        box.makeEmpty()

        skinnedMeshes.forEach((mesh) => {
            box.expandByObject(mesh, true)
        })

        lowest = Math.min(lowest, box.min.y)
    }

    action.stop()

    return Math.min(MAX_FLOOR_Y, lowest)
}

interface ExerciseCharacterProps
    extends ExerciseAnimationViewerProps {
    floorY: number | null
    onFloorYChange: (floorY: number) => void
}

function ExerciseCharacter({
                               exercise,
                               floorY,
                               onFloorYChange,
                           }: ExerciseCharacterProps) {
    const character = useGLTF(
        '/models/FormLabCharacter.glb',
    )

    const animationSource = useGLTF(
        exercise.animationReference
            ? `/animations/${exercise.animationReference}.glb`
            : '/animations/standing_animation.glb',
    )

    const { mixer } = useAnimations(
        animationSource.animations,
        character.scene,
    )

    /*
     * Make the character participate in
     * the floor lighting and shadows.
     */
    useEffect(() => {
        character.scene.traverse(
            (object) => {
                if (
                    object instanceof THREE.Mesh
                ) {
                    object.castShadow = true
                    object.receiveShadow = true
                }
            },
        )
    }, [character.scene])

    const leftHandAttachment =
        character.scene.getObjectByName(
            'Attachment_Hand_L',
        )

    const rightHandAttachment =
        character.scene.getObjectByName(
            'Attachment_Hand_R',
        )

    useEffect(() => {
        console.log(
            'Left hand attachment:',
            leftHandAttachment,
        )

        console.log(
            'Right hand attachment:',
            rightHandAttachment,
        )
    }, [
        leftHandAttachment,
        rightHandAttachment,
    ])

    /*
     * Put the floor under the lowest point of this animation. Declared
     * before the playback effect so the measurement is finished (and the
     * action stopped) before playback starts.
     */
    useEffect(() => {
        const animation =
            animationSource.animations[0]

        if (!animation) {
            onFloorYChange(MAX_FLOOR_Y)

            return
        }

        onFloorYChange(
            measureFloorY(
                character.scene,
                mixer,
                animation,
            ),
        )
    }, [
        mixer,
        character.scene,
        animationSource.animations,
        onFloorYChange,
    ])

    useEffect(() => {
        const animation =
            animationSource.animations[0]

        if (!animation) {
            console.warn(
                'No animation found:',
                exercise.animationReference,
            )

            return
        }

        const action =
            mixer.clipAction(
                animation,
                character.scene,
            )

        action.reset()

        action.setLoop(
            THREE.LoopRepeat,
            Infinity,
        )

        action.clampWhenFinished =
            false

        action.play()

        console.log(
            'Playing animation:',
            animation.name,
        )

        console.log(
            'Animation duration:',
            animation.duration,
        )

        console.log(
            'Animation tracks:',
            animation.tracks.length,
        )

        return () => {
            action.stop()
            mixer.stopAllAction()
        }
    }, [
        mixer,
        character.scene,
        animationSource.animations,
        exercise.animationReference,
    ])

    const dumbbellEquipment =
        exercise.equipment.find(
            (equipment) =>
                equipment.modelReference ===
                'dumbbell',
        )

    const benchEquipment =
        exercise.equipment.find(
            (equipment) =>
                equipment.modelReference ===
                'bench',
        )

    const boxEquipment =
        exercise.equipment.find(
            (equipment) =>
                equipment.modelReference ===
                'box',
        )

    const barbellEquipment =
        exercise.equipment.find(
            (equipment) =>
                equipment.modelReference ===
                'barbell',
        )

    /*
     * =========================
     * DUMBBELL POSITIONS
     * =========================
     *
     * These are intentionally kept
     * at zero because the dumbbells
     * are parented directly to the
     * hand attachment points.
     */

    const LEFT_DUMBBELL_POSITION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const RIGHT_DUMBBELL_POSITION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const LEFT_DUMBBELL_ROTATION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const RIGHT_DUMBBELL_ROTATION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const LEFT_DUMBBELL_SCALE:
        [number, number, number] = [
        1,
        1,
        1,
    ]

    const RIGHT_DUMBBELL_SCALE:
        [number, number, number] = [
        1,
        1,
        1,
    ]

    /*
     * =========================
     * BENCH POSITION
     * =========================
     *
     * This is your current
     * hard-coded position.
     *
     * DO NOT change this for now.
     */

    const BENCH_POSITION:
        [number, number, number] = [
        0,
        0.3,
        -0.5,
    ]

    const BENCH_ROTATION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const BENCH_SCALE:
        [number, number, number] = [
        1,
        1,
        1,
    ]

    /*
     * =========================
     * BOX POSITION
     * =========================
     *
     * The box rests on the floor, so
     * its height always follows the
     * measured floor. Its x/z come
     * from an Attachment_Box empty in
     * the animation GLB (Blender
     * y = 0.78 (depth) is three.js
     * z = -0.78). Animations without
     * that empty use the default
     * below.
     */

    const boxAttachment =
        animationSource.scene.getObjectByName(
            'Attachment_Box',
        )

    const boxAttachmentPosition =
        useMemo(() => {
            if (!boxAttachment) {
                return null
            }

            animationSource.scene.updateMatrixWorld(
                true,
            )

            return boxAttachment.getWorldPosition(
                new THREE.Vector3(),
            )
        }, [
            animationSource.scene,
            boxAttachment,
        ])

    const BOX_POSITION:
        [number, number, number] = [
        boxAttachmentPosition?.x ?? 0,
        floorY ?? MAX_FLOOR_Y,
        boxAttachmentPosition?.z ?? -0.78,
    ]

    const BOX_ROTATION:
        [number, number, number] = [
        0,
        0,
        0,
    ]

    const BOX_SCALE:
        [number, number, number] = [
        1,
        1,
        1,
    ]

    return (
        <>
            {/* =========================
                CHARACTER
               ========================= */}

            <primitive
                object={character.scene}
                dispose={null}
            />

            {/* =========================
                LEFT DUMBBELL
               ========================= */}

            {dumbbellEquipment &&
                leftHandAttachment && (
                    <EquipmentModel
                        modelReference="dumbbell"
                        parent={
                            leftHandAttachment
                        }
                        position={
                            LEFT_DUMBBELL_POSITION
                        }
                        rotation={
                            LEFT_DUMBBELL_ROTATION
                        }
                        scale={
                            LEFT_DUMBBELL_SCALE
                        }
                    />
                )}

            {/* =========================
                RIGHT DUMBBELL
               ========================= */}

            {dumbbellEquipment &&
                rightHandAttachment && (
                    <EquipmentModel
                        modelReference="dumbbell"
                        parent={
                            rightHandAttachment
                        }
                        position={
                            RIGHT_DUMBBELL_POSITION
                        }
                        rotation={
                            RIGHT_DUMBBELL_ROTATION
                        }
                        scale={
                            RIGHT_DUMBBELL_SCALE
                        }
                    />
                )}

            {/* =========================
                BENCH
               ========================= */}

            {benchEquipment && (
                <BenchModel
                    position={
                        BENCH_POSITION
                    }
                    rotation={
                        BENCH_ROTATION
                    }
                    scale={
                        BENCH_SCALE
                    }
                />
            )}

            {/* =========================
                BOX
               ========================= */}

            {boxEquipment && (
                <BoxModel
                    position={
                        BOX_POSITION
                    }
                    rotation={
                        BOX_ROTATION
                    }
                    scale={
                        BOX_SCALE
                    }
                />
            )}

            {/* =========================
                BARBELL
               ========================= */}

            {barbellEquipment &&
                leftHandAttachment &&
                rightHandAttachment && (
                    <BarbellModel
                        leftHand={
                            leftHandAttachment
                        }
                        rightHand={
                            rightHandAttachment
                        }
                    />
                )}
        </>
    )
}

function ExerciseAnimationScene({
                                    exercise,
                                }: ExerciseAnimationViewerProps) {
    /*
     * Measured from the animation once the character has loaded, so the
     * floor is only drawn after that.
     */
    const [floorY, setFloorY] =
        useState<number | null>(null)

    return (
        <>
            <ambientLight
                intensity={1.5}
            />

            <directionalLight
                position={[
                    3,
                    5,
                    4,
                ]}
                intensity={3}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
            />

            <directionalLight
                position={[
                    -3,
                    3,
                    -2,
                ]}
                intensity={2}
            />

            <pointLight
                position={[
                    0,
                    2,
                    2,
                ]}
                intensity={2}
            />

            {/* =========================
                FLOOR
               =========================

               Large floor so its edge
               is not visible while using
               full OrbitControls.
            */}

            {floorY !== null && (
                <mesh
                    rotation={[
                        -Math.PI / 2,
                        0,
                        0,
                    ]}
                    position={[
                        0,
                        floorY,
                        0,
                    ]}
                    receiveShadow
                >
                    <planeGeometry
                        args={[200, 200]}
                    />

                    <meshStandardMaterial
                        color="#181818"
                        roughness={0.8}
                    />
                </mesh>
            )}

            {/* =========================
                CONTACT SHADOW
               ========================= */}

            <ContactShadows
                position={[
                    0,
                    -0.7,
                    0,
                ]}
                opacity={0.45}
                scale={4}
                blur={2}
                far={2}
            />

            <Suspense fallback={null}>
                <ExerciseCharacter
                    exercise={exercise}
                    floorY={floorY}
                    onFloorYChange={setFloorY}
                />
            </Suspense>

            {/* =========================
                FULL ORBIT CONTROLS
               ========================= */}

            <OrbitControls
                makeDefault
                enablePan={false}
                minDistance={1.5}
                maxDistance={6}
            />
        </>
    )
}

export function ExerciseAnimationViewer({
                                            exercise,
                                        }: ExerciseAnimationViewerProps) {
    return (
        <div className="exercise-character-viewer">

            {/* =========================
                360° ROTATION INDICATOR
               ========================= */}

            <div
                className="exercise-viewer-rotation-indicator"
                aria-hidden="true"
            >
                <span className="exercise-viewer-rotation-arrow exercise-viewer-rotation-arrow-left">
                    ↶
                </span>

                <span className="exercise-viewer-rotation-label">
                    360°
                </span>

                <span className="exercise-viewer-rotation-arrow exercise-viewer-rotation-arrow-right">
                    ↷
                </span>
            </div>

            <Canvas
                shadows
                camera={{
                    position: [
                        0,
                        1.2,
                        4,
                    ],
                    fov: 45,
                    near: 0.01,
                    far: 1000,
                }}
                dpr={[1, 2]}
            >
                <color
                    attach="background"
                    args={[
                        '#111111',
                    ]}
                />

                <ExerciseAnimationScene
                    exercise={exercise}
                />
            </Canvas>
        </div>
    )
}

useGLTF.preload(
    '/models/FormLabCharacter.glb',
)

useGLTF.preload(
    '/animations/dumbbell_bench_press.glb',
)

useGLTF.preload(
    '/equipment/dumbbell.glb',
)

useGLTF.preload(
    '/equipment/bench.glb',
)
