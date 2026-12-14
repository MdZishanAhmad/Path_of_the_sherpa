import {
  Activity, Award, BookOpen, Compass, Clock, Eye, Flag, Globe, HandHeart, Heart, HeartHandshake, Leaf, Lightbulb, MapPin, MapPinned, MessageCircle,
  Mountain, MountainSnow, Phone, ShieldCheck, Smile, Sprout, Star, Sun, Tent, Trees, Users, Footprints, Camera, Backpack, Binoculars, Plane, Utensils, Wallet, CheckCircle2,
} from 'lucide-react'

// Icons the admin can pick for feature cards (value = key).
export const iconMap = {
  Activity, Award, BookOpen, Compass, Clock, Eye, Flag, Globe, HandHeart, Heart, HeartHandshake, Leaf, Lightbulb, MapPin, MapPinned, MessageCircle,
  Mountain, MountainSnow, Phone, ShieldCheck, Smile, Sprout, Star, Sun, Tent, Trees, Users, Footprints, Camera, Backpack, Binoculars, Plane, Utensils, Wallet, CheckCircle2,
}
export const iconNames = Object.keys(iconMap)

export function Icon({ name, fallback = 'Mountain', ...props }) {
  const C = iconMap[name] || iconMap[fallback]
  return <C {...props} />
}
