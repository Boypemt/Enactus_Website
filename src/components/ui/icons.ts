/**
 * The icon set. Every icon the site may use is imported here by name, so the
 * bundle only ever carries icons that something actually renders, and so
 * `Icon`'s `name` prop is a closed union that `astro check` can verify.
 *
 * To use a new icon: add one import and one entry, then it appears on the
 * styleguide automatically. Keys are Lucide's own kebab-case names, so there
 * is no translation layer to get wrong — look a name up at lucide.dev/icons.
 *
 * There are no brand icons (Facebook, Instagram, LINE) on purpose. Lucide
 * removed them, and CLAUDE.md golden rule 7 keeps other people's marks off
 * the site unless the team supplies the official files. Social channels get
 * the generic `link` icon and their name in text.
 */
import ArrowLeft from '@lucide/astro/icons/arrow-left';
import ArrowRight from '@lucide/astro/icons/arrow-right';
import Award from '@lucide/astro/icons/award';
import Calendar from '@lucide/astro/icons/calendar';
import Check from '@lucide/astro/icons/check';
import ChevronDown from '@lucide/astro/icons/chevron-down';
import ChevronRight from '@lucide/astro/icons/chevron-right';
import ExternalLink from '@lucide/astro/icons/external-link';
import GraduationCap from '@lucide/astro/icons/graduation-cap';
import Handshake from '@lucide/astro/icons/handshake';
import House from '@lucide/astro/icons/house';
import Leaf from '@lucide/astro/icons/leaf';
import Link from '@lucide/astro/icons/link';
import Mail from '@lucide/astro/icons/mail';
import MapPin from '@lucide/astro/icons/map-pin';
import Menu from '@lucide/astro/icons/menu';
import MessageCircle from '@lucide/astro/icons/message-circle';
import Phone from '@lucide/astro/icons/phone';
import Presentation from '@lucide/astro/icons/presentation';
import Store from '@lucide/astro/icons/store';
import Users from '@lucide/astro/icons/users';
import X from '@lucide/astro/icons/x';

export const icons = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  award: Award,
  calendar: Calendar,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  'external-link': ExternalLink,
  'graduation-cap': GraduationCap,
  handshake: Handshake,
  house: House,
  leaf: Leaf,
  link: Link,
  mail: Mail,
  'map-pin': MapPin,
  menu: Menu,
  'message-circle': MessageCircle,
  phone: Phone,
  presentation: Presentation,
  store: Store,
  users: Users,
  x: X,
} as const;

export type IconName = keyof typeof icons;

/** Every icon name, sorted, for the styleguide. */
export const iconNames = Object.keys(icons) as IconName[];
