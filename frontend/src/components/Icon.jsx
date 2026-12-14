import { Activity, Award, BookOpen, Compass, Clock, Eye, Flag, Globe, HandHeart, Heart, HeartHandshake, Leaf, Lightbulb, MapPin, MapPinned, MessageCircle, Mountain, MountainSnow, Phone, ShieldCheck, Smile, Sprout, Star, Sun, Tent, Trees, Users, Footprints, Camera, Backpack, Binoculars, Plane, Utensils, Wallet, CheckCircle2 } from 'lucide-react'

const map = { Activity, Award, BookOpen, Compass, Clock, Eye, Flag, Globe, HandHeart, Heart, HeartHandshake, Leaf, Lightbulb, MapPin, MapPinned, MessageCircle, Mountain, MountainSnow, Phone, ShieldCheck, Smile, Sprout, Star, Sun, Tent, Trees, Users, Footprints, Camera, Backpack, Binoculars, Plane, Utensils, Wallet, CheckCircle2 }

// Icon chosen by name in the admin (falls back to a mountain).
export default function Icon({ name, fallback = 'Mountain', ...props }) {
  const C = map[name] || map[fallback]
  return <C {...props} />
}
