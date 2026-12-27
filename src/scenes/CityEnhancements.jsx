import { Component, Suspense } from 'react'
import { ContactShadows, Environment } from '@react-three/drei'

class EnhancementErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

// Deferred Drei city HDRI and dynamic contact shadows loaded strictly AFTER initial WebGL paint.
function CityEnhancements({ includeShadows = true }) {
  return (
    <EnhancementErrorBoundary>
      <Suspense fallback={null}>
        <Environment preset="city" />
      </Suspense>
      {includeShadows && (
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.42}
          scale={6}
          blur={2.4}
          far={3.5}
          resolution={256}
        />
      )}
    </EnhancementErrorBoundary>
  )
}

export default CityEnhancements
