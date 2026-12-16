import React from 'react';
import clsx from 'clsx';
import Icon from '../components/Icon'

/**
 * Sidebar wording for the plan badges. Every Growth feature is also in
 * Enterprise, so a sidebar entry carries one badge naming the minimum plan,
 * where a page can still list each plan it belongs to.
 */
export const SIDEBAR_PLAN_TOOLTIPS = {
  growth: 'Available in the Growth and Enterprise plans.',
  enterprise: 'Requires an Enterprise plan.',
};

export default function Badge({
  children,
  className,
  link = '',
  noLink = false,
  variant = '',
  icon,
  iconClasses,
  feature,
  version,
  tooltip,
  inline = false,
  noTooltip = false,
  iconOnly = false,
  ...rest
}) {
  const variantNormalized = variant.toLowerCase().replace(/\W/g, '');

  return (
    <span
      className={clsx(
        'badge',
        'badge--feature',
        ((!feature && !version) && variantNormalized && `badge--${variantNormalized.toLowerCase()}`),
        (version && `badge--version`),
        (feature && `badge--featureflag`),
        ((variant === "Updated" || variant === "New") && `badge--content`),
        (inline && 'badge--inline'), 
        className,
        (noTooltip && 'badge--no-tooltip'),
        (iconOnly && 'badge--icon-only')
      )}
      {...(iconOnly && tooltip ? { 'aria-label': tooltip } : {})}
      {...rest}
    >
      {(noLink || !link) ? (
        <>
          {(variant === "Updated" || variant === "New") ? (
            <>
              <span>
                <Icon
                  name={icon}
                  {...(iconClasses ? { classes: iconClasses } : {})}
                />
                {!iconOnly && <span className="badge__text">{variant}</span>}
              </span>
              {!noTooltip && tooltip && <span className="badge__tooltip">{tooltip}</span>}
            </>
          ) : (
            <>
              {icon && (
                <Icon
                  name={icon}
                  {...(iconClasses ? { classes: iconClasses } : {})}
                />
              )}
              {!iconOnly && variant}
              {!noTooltip && tooltip && <span className="badge__tooltip">{tooltip}</span>}
            </>
          )}
        </>
      ) : (
        <a className="badge__link" href={link}>
          {icon && (
            <Icon 
              name={icon} 
              {...(iconClasses ? { classes: iconClasses } : {})}
            />
          )}
          {!iconOnly && variant}
          {!noTooltip && tooltip && <span className="badge__tooltip">{tooltip}</span>}
        </a>
      )}
      {children}
    </span>
  );
}

export function AlphaBadge(props) {
  return (
    <Badge
      variant="Alpha"
      {...props}
    />
  );
}

export function BetaBadge(props) {
  return (
    <Badge
      variant="Beta"
      {...props}
    />
  );
}

export function UnstableBadge(props) {
  return (
    <Badge
      variant="Unstable"
      tooltip="This API is experimental: its name, shape, and types can change in a minor release."
      {...props}
    />
  );
}

export function FeatureFlagBadge(props) {
  return (
    <Badge
      variant={props.feature ?? "Feature Flag"}
      link="/cms/configurations/features"
      icon="toggle-right"
      tooltip={`This feature requires ${props.feature ? 'the ' + props.feature + ' feature flag' : 'a feature flag'} to be enabled.`}
      {...props}
    />
  );
}

export function EnterpriseBadge(props) {
  return (
    <Badge
      variant="Enterprise"
      link="https://strapi.io/contact-sales"
      icon="feather"
      tooltip="This feature is available with an Enterprise plan."
      {...props}
    />
  );
}

export function GrowthBadge(props) {
  return (
    <Badge
      variant="Growth"
      link="https://strapi.io/pricing-self-hosted"
      icon="feather"
      tooltip="This feature is available with a Growth plan."
      {...props}
    />
  );
}

/**
 * The add-ons sold on top of a plan. Each key is a value of the `name` prop of
 * AddonBadge. An add-on badge sits next to the plan badge it extends.
 */
const ADDONS = {
  sso: {
    label: 'SSO',
    link: 'https://strapi.io/pricing-self-hosted',
    tooltip: 'This feature is available with the SSO add-on.',
  },
  ai: {
    label: 'AI add-on',
    link: 'https://strapi.io/pricing-cms',
    tooltip: 'Included in the Growth plan. On the Enterprise plan, requires Strapi AI Enterprise, a paid add-on.',
  },
  spaces: {
    label: 'Spaces add-on',
    link: 'https://strapi.io/contact-sales',
    tooltip: 'This feature requires Spaces, a paid add-on on the Enterprise plan.',
  },
};

export function AddonBadge({ name = '', className, ...props }) {
  const addon = ADDONS[name.toLowerCase()];
  if (!addon) {
    throw new Error(`AddonBadge: unknown add-on "${name}". Use one of: ${Object.keys(ADDONS).join(', ')}.`);
  }
  return (
    <Badge
      variant={addon.label}
      link={addon.link}
      icon="plus"
      iconClasses="ph ph-plus ph-bold"
      tooltip={addon.tooltip}
      className={clsx('badge--addon', className)}
      {...props}
    />
  );
}

// Kept so that pages written before AddonBadge still build.
export function SsoBadge(props) {
  return <AddonBadge name="sso" {...props} />;
}

export function AiAddonBadge(props) {
  return <AddonBadge name="ai" {...props} />;
}

export function CloudProBadge(props) {
  return (
    <Badge
      variant="Pro"
      link="https://strapi.io/pricing-cloud"
      icon="cloud"
      tooltip="This feature is available with a Strapi Cloud Pro plan."
      {...props}
    />
  );
}

export function CloudBusinessBadge(props) {
  return (
    <Badge
      variant="Business"
      link="https://strapi.io/pricing-cloud"
      icon="cloud"
      tooltip="This feature is available with a Strapi Cloud Business plan."
      {...props}
    />
  );
}

export function CloudStarterBadge(props) {
  return (
    <Badge
      variant="Starter"
      link="https://strapi.io/pricing-cloud"
      icon="cloud"
      tooltip="This feature is available with a Strapi Cloud Starter plan."
      {...props}
    />
  );
}

/**
 * Flags a feature that works without AI but gains from it. It is not a plan
 * badge: it can sit next to one, and it carries no pricing link.
 */
export function AiBadge(props) {
  return (
    <Badge
      variant="AI-enhanced"
      icon="sparkle"
      tooltip="Can optionally be enhanced with AI."
      {...props}
    />
  );
}

export function NewBadge(props) {
  return (
    <Badge
      variant="New"
      icon="confetti"
      tooltip="This content is new."
      {...props}
    />
  );
}

export function UpdatedBadge(props) {
  return (
    <Badge
      variant="Updated"
      icon="pencil-simple"
      tooltip="This content was recently updated."
      {...props}
    />
  );
}

export function VersionBadge(props) {
  return (
    <Badge
      variant={props.version}
      tooltip={`This feature requires Strapi version ${props.version} or later.`}
      {...props}
    />
  )
}