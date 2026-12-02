import {
  BarbellIcon,
  DesktopIcon,
  FilmSlateIcon,
  ForkKnifeIcon,
  GearIcon,
  HouseIcon,
  PackageIcon,
  UserIcon,
  UsersThreeIcon,
  WalletIcon,
  type Icon,
} from 'phosphor-react-native';

import type { NavKey } from '@omni/shared/navigation';

/** Mismos íconos que `NAV_ICONS` de web (`shared/navigation/nav-registry.tsx`). */
export const NAV_ICONS: Record<NavKey, Icon> = {
  home: HouseIcon,
  media: FilmSlateIcon,
  gym: BarbellIcon,
  expenses: WalletIcon,
  'pc-control': DesktopIcon,
  pantry: PackageIcon,
  meals: ForkKnifeIcon,
  'split-expenses': UsersThreeIcon,
  profile: UserIcon,
  admin: GearIcon,
};
