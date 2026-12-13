import type { StyleDef } from '../types'
import { spotlightStyle } from './Spotlight'
import { marqueeStyle } from './Marquee'
import { cluster3dStyle } from './Cluster3d'

// In the order they appear on the Carousel page
export const carouselStyles: StyleDef[] = [spotlightStyle, marqueeStyle, cluster3dStyle]
