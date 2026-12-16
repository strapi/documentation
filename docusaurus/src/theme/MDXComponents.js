import React from 'react';
// Import the original mapper
import MDXComponents from '@theme-original/MDXComponents';
/** Import built-in Docusaurus components at the global level
 * so we don't have to re-import them in every file
 */
import DocCardList from '@theme/DocCardList';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
// Import custom components, globally as well
import Request from '../components/Request';
import Response from '../components/Response';
import ApiCall from '../components/ApiCall';
import Columns from '../components/Columns';
import ColumnLeft from '../components/ColumnLeft';
import ColumnRight from '../components/ColumnRight';
import FeedbackPlaceholder from '../components/FeedbackPlaceholder';
import CustomDocCard from '../components/CustomDocCard';
import CustomDocCardsWrapper from '../components/CustomDocCardsWrapper';
import ExpandableDocCardsWrapper from '../components/ExpandableDocCardsWrapper';
import ExpandableContent from '../components/ExpandableContent.js';
import { InteractiveQueryBuilder } from '../components/InteractiveQueryBuilder/InteractiveQueryBuilder';
import { AlphaBadge, BetaBadge, UnstableBadge, FeatureFlagBadge, EnterpriseBadge, GrowthBadge, SsoBadge, AiBadge, AiAddonBadge, AddonBadge, CloudStarterBadge, CloudProBadge, CloudBusinessBadge, NewBadge, UpdatedBadge, VersionBadge } from '../components/Badge';
import { SideBySideColumn, SideBySideContainer } from '../components';
import ThemedImage from '@theme/ThemedImage';
import { Tldr } from '../components/Tldr.jsx';
import {
  MultiLanguageSwitcher,
  MultiLanguageSwitcherRequest,
  MultiLanguageSwitcherResponse,
} from '../components/MultiLanguageSwitcher';
import { Annotation } from '../components/Annotation';
import SubtleCallout from '../components/SubtleCallout';
import { PluginsConfigurationFile, HeadlessCms, DocumentDefinition, Codemods, NamingConventions } from '../components/ReusableAnnotationComponents/ReusableAnnotationComponents';
import Icon from '../components/Icon';
import Guideflow from '../components/Guideflow';
import InteractiveDemo from '../components/InteractiveDemo/InteractiveDemo';
import { ExternalLink } from '../components/ExternalLink';
import BreakingChangeIdCard from '../components/BreakingChangeIdCard';
import MermaidWithFallback from '../components/MermaidWithFallback.js';
import IdentityCard, { IdentityCardItem } from '../components/IdentityCard';
import Checklist, { ChecklistItem } from '../components/Checklist';
// Debug component for testing, for instance the AIToolbar configuration
import DebugComponent from '../components/DebugComponent';
// V3: API 2-column layout
import Endpoint from '../components/ApiReference/Endpoint';
import Responses, { ResponseTab } from '../components/ApiReference/Responses';
import StepDetails from '../components/StepDetails/StepDetails';
import NextSteps from '../components/NextSteps/NextSteps';

export default {
  // Re-use the default mapping
  ...MDXComponents,

  /**
   * Components below are imported within the global scope,
   * meaning you don't have to insert the typical 'import SomeStuff from '/path/to/stuff' line
   * at the top of a Markdown file before being able to use these components
   *  — see https://docusaurus.io/docs/next/markdown-features/react#mdx-component-scope
   */
  DocCardList,
  Tabs,
  TabItem,
  Request,
  Response,
  ApiCall,
  AlphaBadge,
  BetaBadge,
  UnstableBadge,
  FeatureFlagBadge,
  EnterpriseBadge,
  GrowthBadge,
  SsoBadge,
  AiBadge,
  AiAddonBadge,
  AddonBadge,
  NewBadge,
  UpdatedBadge,
  CloudStarterBadge,
  CloudProBadge,
  CloudBusinessBadge,
  VersionBadge,
  Columns,
  ColumnLeft,
  ColumnRight,
  FeedbackPlaceholder,
  CustomDocCard,
  CustomDocCardsWrapper,
  ExpandableDocCardsWrapper,
  ExpandableContent,
  InteractiveQueryBuilder,
  SubtleCallout,
  ThemedImage,
  MermaidWithFallback,
  SideBySideColumn,
  SideBySideContainer,
  MultiLanguageSwitcher,
  MultiLanguageSwitcherRequest,
  MultiLanguageSwitcherResponse,
  Guideflow,
  InteractiveDemo,
  Annotation,
  Icon,
  ExternalLink,
  BreakingChangeIdCard,
  Checklist,
  ChecklistItem,
  IdentityCard,
  IdentityCardItem,
  Tldr,
  DebugComponent,
  /**
   * Reusable annotation components go below👇
   */
  PluginsConfigurationFile,
  HeadlessCms,
  DocumentDefinition,
  Codemods,
  NamingConventions,
  Endpoint,
  Responses,
  ResponseTab,
  StepDetails,
  NextSteps,
};
