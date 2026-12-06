import {
  BriefcaseBusiness,
  BusFront,
  CircleEllipsis,
  Gamepad2,
  Gift,
  BookOpen,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { Category, EntryType } from '../types'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types'

interface CategoryMeta {
  label: Category
  color: string
  tint: string
  icon: LucideIcon
  plural: boolean
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  'Pocket money': {
    label: 'Pocket money',
    color: '#2f8f6b',
    tint: '#e1f2e9',
    icon: Wallet,
    plural: false,
  },
  Gift: {
    label: 'Gift',
    color: '#d86f9d',
    tint: '#fbe8f0',
    icon: Gift,
    plural: false,
  },
  'Part-time': {
    label: 'Part-time',
    color: '#4f9c93',
    tint: '#e3f3f0',
    icon: BriefcaseBusiness,
    plural: false,
  },
  'Food & snacks': {
    label: 'Food & snacks',
    color: '#ef765f',
    tint: '#fdebe6',
    icon: UtensilsCrossed,
    plural: true,
  },
  Travel: {
    label: 'Travel',
    color: '#5c86d8',
    tint: '#e9effb',
    icon: BusFront,
    plural: false,
  },
  Books: {
    label: 'Books',
    color: '#d9a331',
    tint: '#fcf2d8',
    icon: BookOpen,
    plural: true,
  },
  Entertainment: {
    label: 'Entertainment',
    color: '#9a7ec4',
    tint: '#f1ecf9',
    icon: Gamepad2,
    plural: false,
  },
  Other: {
    label: 'Other',
    color: '#7d8b83',
    tint: '#eef0ed',
    icon: CircleEllipsis,
    plural: false,
  },
}

export function getCategoriesFor(type: EntryType): readonly Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
}

export function isCategoryForType(category: Category, type: EntryType): boolean {
  return getCategoriesFor(type).includes(category)
}
