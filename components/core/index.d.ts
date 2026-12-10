import type { FC, ReactElement } from "react";
import type { ButtonProps } from "./Button";
import type { CardProps } from "./Card";
import type { ChipProps } from "./Chip";
import type { BadgeProps } from "./Badge";
import type { InputProps } from "./Input";
import type { SearchFieldProps } from "./SearchField";
import type { StatTileProps } from "./StatTile";
import type { GroupProps } from "./Group";
import type { RowProps } from "./Row";
import type { GlyphTileProps, GlyphTone } from "./GlyphTile";
import type { TabsProps, TabsItem } from "./Tabs";
import type { SegmentedProps, SegmentedOption } from "./Segmented";
import type { SwitchProps } from "./Switch";
import type { SliderProps } from "./Slider";
import type { StatStripProps, StatStripItem } from "./StatStrip";
import type { TableProps, TableColumn } from "./Table";
import type { SwatchesProps, SwatchOption } from "./Swatches";
import type { IconProps, IconName } from "./Icon";
import type { SheetProps } from "./Sheet";
import type { PopoverProps } from "./Popover";
import type { DialogProps } from "./Dialog";
import type { MenuProps, MenuItem, MenuAction, MenuSeparator } from "./Menu";
import type { TooltipProps } from "./Tooltip";
import type { FieldProps } from "./Field";
import type { SelectProps, SelectOption } from "./Select";
import type { TextareaProps } from "./Textarea";
import type { CheckboxProps } from "./Checkbox";
import type { BannerProps, BannerTone } from "./Banner";
import type { ToastProps, ToastAction } from "./Toast";
import type { SkeletonProps } from "./Skeleton";
import type { ProgressProps } from "./Progress";
import type { EmptyStateProps } from "./EmptyState";
import type { ErrorStateProps } from "./ErrorState";
import type { PageHeaderProps } from "./PageHeader";
import type { ToolbarProps } from "./Toolbar";
import type { TabBarProps, TabBarItem } from "./TabBar";
import type { SideNavProps, SideNavItem, SideNavPage, SideNavSection, SideNavHeading, SideNavDivider } from "./SideNav";
import type { PageShellProps } from "./PageShell";
import type { PageHeadingProps } from "./PageHeading";

export type {
  ButtonProps,
  CardProps,
  ChipProps,
  BadgeProps,
  InputProps,
  SearchFieldProps,
  StatTileProps,
  GroupProps,
  RowProps,
  GlyphTileProps,
  GlyphTone,
  SegmentedProps,
  TabsProps,
  TabsItem,
  SegmentedOption,
  SwitchProps,
  SliderProps,
  StatStripProps,
  StatStripItem,
  TableProps,
  TableColumn,
  SwatchesProps,
  SwatchOption,
  IconProps,
  SheetProps,
  PopoverProps,
  DialogProps,
  MenuProps,
  MenuItem,
  MenuAction,
  MenuSeparator,
  TooltipProps,
  FieldProps,
  SelectProps,
  SelectOption,
  TextareaProps,
  CheckboxProps,
  IconName,
  BannerProps,
  BannerTone,
  ToastProps,
  ToastAction,
  SkeletonProps,
  ProgressProps,
  EmptyStateProps,
  ErrorStateProps,
  PageHeaderProps,
  ToolbarProps,
  TabBarProps,
  TabBarItem,
  SideNavProps,
  SideNavItem,
  SideNavPage,
  SideNavSection,
  SideNavHeading,
  SideNavDivider,
  PageShellProps,
  PageHeadingProps,
};

export declare const Button: FC<ButtonProps>;
export declare const Card: FC<CardProps>;
export declare const Chip: FC<ChipProps>;
export declare const Badge: FC<BadgeProps>;
export declare const Input: FC<InputProps>;
export declare const SearchField: FC<SearchFieldProps>;
export declare const StatTile: FC<StatTileProps>;

export declare const Group: FC<GroupProps>;
export declare const Row: FC<RowProps>;
export declare const GlyphTile: FC<GlyphTileProps>;
export declare function Segmented<T extends string = string>(props: SegmentedProps<T>): ReactElement;
export declare function Tabs<T extends string = string>(props: TabsProps<T>): ReactElement;
export declare const Switch: FC<SwitchProps>;
export declare const Slider: FC<SliderProps>;
export declare const StatStrip: FC<StatStripProps>;
export declare function Table<Row = Record<string, unknown>>(props: TableProps<Row>): ReactElement;
export declare function Swatches<T extends string = string>(props: SwatchesProps<T>): ReactElement;

// Icons.
export declare const Icon: FC<IconProps>;
export { ICON_NAMES } from "./Icon";

// Elevation.
export declare const Sheet: FC<SheetProps>;
export declare const Popover: FC<PopoverProps>;
export declare const Dialog: FC<DialogProps>;
export declare const Menu: FC<MenuProps>;
export declare const Tooltip: FC<TooltipProps>;

// Forms.
export declare const Field: FC<FieldProps>;
export declare const Select: FC<SelectProps>;
export declare const Textarea: FC<TextareaProps>;
export declare const Checkbox: FC<CheckboxProps>;

// Feedback and states.
export declare const Banner: FC<BannerProps>;
export declare const Toast: FC<ToastProps>;
export declare const Skeleton: FC<SkeletonProps>;
export declare const Progress: FC<ProgressProps>;
export declare const EmptyState: FC<EmptyStateProps>;
export declare const ErrorState: FC<ErrorStateProps>;

// App chrome.
export declare const PageHeader: FC<PageHeaderProps>;
export declare const Toolbar: FC<ToolbarProps>;
export declare const TabBar: FC<TabBarProps>;
export declare const SideNav: FC<SideNavProps>;
export declare const PageShell: FC<PageShellProps>;
export declare const PageHeading: FC<PageHeadingProps>;
