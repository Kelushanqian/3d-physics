import './App.css'
// 画布
import { Canvas } from '@react-three/fiber'
// 主组件
import Experience from './Experience.jsx'

function App() {

  return (
    <>
      {/* 画布 */}
      <Canvas
        shadows
        camera={ {
            fov: 45,
            near: 0.1,
            far: 200,
            position: [ -10, 50, -15 ]
        } }
      >
          <Experience />
      </Canvas>
    </>
  )
}

export default App
