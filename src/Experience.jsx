import { OrbitControls } from '@react-three/drei'
import { InstancedRigidBodies, RigidBody, Physics } from '@react-three/rapier'
import { useControls } from 'leva'

import { useMemo, useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Experience()
{
    const { debug } = useControls("Physics", { debug: false })
    const instancesRef = useRef()
    const twister = useRef()
    const [ jumpSound ] = useState(() => new Audio('/jump.ogg'))

    const cubesCount = 100
    const instances = useMemo(() =>
    {
        const instances = []
        for(let i = 0; i < cubesCount; i++)
        {
            instances.push({
                key: 'instance_' + i,
                position:
                [
                    (Math.random() - 0.5) * 8,
                    6 + i * 0.2,
                    (Math.random() - 0.5) * 8
                ],
                rotation: [ Math.random(), Math.random(), Math.random() ],
            })
        }

        return instances
    }, [])

    useFrame((state) =>
    {
        if (!twister.current) return
        
        const time = state.clock.getElapsedTime()
        const angle = time * 0.5
        const x = Math.cos(angle) * 5
        const z = Math.sin(angle) * 5

        const eulerRotation = new THREE.Euler(0, time * 3, 0)
        const quaternionRotation = new THREE.Quaternion()
        quaternionRotation.setFromEuler(eulerRotation)
        twister.current.setNextKinematicRotation(quaternionRotation)
        twister.current.setNextKinematicTranslation({ x: x, y: - 0.8, z: z })
    })
    
    const instanceJump = (event) =>
    {
        event.stopPropagation()
        const instanceId = event.instanceId
        const api = instancesRef.current?.[instanceId]
        if (!api) return
        if (api)
        {
            api.wakeUp()
            const mass = api.mass()
            api.applyImpulse({ x: 0, y: 5 * mass, z: 0 })
            api.applyTorqueImpulse({ 
                x: (Math.random() - 0.5) * 2, 
                y: (Math.random() - 0.5) * 2, 
                z: (Math.random() - 0.5) * 2 
            })
            jumpSound.currentTime = 0
            jumpSound.volume = Math.random() * 0.3 + 0.7
            jumpSound.play()
        }
    }

    return <>
        <color args={ [ 'lightblue' ] } attach="background" />
        <OrbitControls
            makeDefault
        />

        <directionalLight 
            castShadow 
            position={ [ -15, 15, 3 ] } 
            intensity={ 3.5 } 
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
            shadow-mapSize={[2048, 2048]}
        />
        <ambientLight intensity={ 2.0 } />

        <Physics debug={debug}>

            {/* 地板 */}
            <RigidBody type="fixed">
                <mesh receiveShadow position-y={ -1.25 }>
                    <boxGeometry args={ [ 20, 0.5, 20] } />
                    <meshStandardMaterial color="seagreen" />
                </mesh>
            </RigidBody>

            {/* 转杆 */}
            <RigidBody
                ref={ twister }
                position={ [ 0, - 0.8, 0 ] }
                friction={ 0 }
                type="kinematicPosition"
            >
                <mesh castShadow scale={ [ 0.4, 0.4, 3 ] }>
                    <boxGeometry />
                    <meshStandardMaterial color="sienna" />
                </mesh>
            </RigidBody>

            {/* 方块 */}
            <InstancedRigidBodies 
                ref={ instancesRef } 
                instances={ instances }
            >
                <instancedMesh 
                    castShadow 
                    receiveShadow 
                    args={ [ null, null, cubesCount ] } 
                    onClick={ instanceJump }
                >
                    <boxGeometry />
                    <meshStandardMaterial color="pink" />
                </instancedMesh>
            </InstancedRigidBodies>
        </Physics>
    </>
}