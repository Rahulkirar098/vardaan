import React from 'react';
import { Pressable, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppContainer,
  AppDivider,
  AppHeader,
  AppIcon,
  AppText,
} from '../../common';
import { colors } from '../../../theme';
import featureStyles from './styles';

export interface PublicInfoSection {
  title: string;
  icon?: LucideIcon;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
}

export interface PublicInfoHighlight {
  label: string;
  value: string;
}

export interface PublicInfoCta {
  title: string;
  description: string;
  buttonLabel: string;
  onPress: () => void;
  testID?: string;
}

export interface PublicInfoFooterLink {
  label: string;
  onPress: () => void;
  testID?: string;
}

export interface PublicInfoScreenProps {
  title: string;
  headerSubtitle?: string;
  subtitle: string;
  intro: string;
  heroIcon: LucideIcon;
  highlights?: readonly PublicInfoHighlight[];
  sections: readonly PublicInfoSection[];
  cta?: PublicInfoCta;
  footerLinks?: readonly PublicInfoFooterLink[];
  onBackPress: () => void;
  testID: string;
}

export function PublicInfoScreen({
  title,
  headerSubtitle = 'Vardaan Workforce Platform',
  subtitle,
  intro,
  heroIcon,
  highlights = [],
  sections,
  cta,
  footerLinks = [],
  onBackPress,
  testID,
}: PublicInfoScreenProps) {
  return (
    <View style={featureStyles.infoScreenRoot} testID={testID}>
      <AppHeader
        onBackPress={onBackPress}
        safeArea
        showBackButton
        subtitle={headerSubtitle}
        testID={`${testID}-header`}
        title={title}
      />

      <AppContainer
        backgroundColor="background"
        contentContainerStyle={featureStyles.infoScrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        safeArea={false}
        scrollable
        showsVerticalScrollIndicator={false}
      >
        <View style={featureStyles.infoContainer}>
          <AppCard
            padding="lg"
            radius="xl"
            style={featureStyles.cardSurface}
            variant="elevated"
          >
            <View style={featureStyles.sectionBody}>
              <View style={featureStyles.infoHeroHeader}>
                <View style={featureStyles.infoHeroBadge}>
                  <AppIcon color={colors.primary} icon={heroIcon} size="md" />
                </View>
                <View style={featureStyles.infoTitleWrap}>
                  <AppText color="primaryDark" variant="h3" weight="bold">
                    {title}
                  </AppText>
                  <AppText color="textSecondary" variant="caption">
                    {subtitle}
                  </AppText>
                </View>
              </View>

              <AppText
                color="textSecondary"
                style={featureStyles.infoBodyText}
                variant="bodySmall"
              >
                {intro}
              </AppText>

              {highlights.length > 0 ? (
                <View style={featureStyles.statsGrid}>
                  {highlights.map(item => (
                    <View
                      key={item.label}
                      style={featureStyles.infoHighlightTile}
                    >
                      <AppText color="textSecondary" variant="caption">
                        {item.label}
                      </AppText>
                      <AppText
                        color="primaryDark"
                        variant="bodySmall"
                        weight="bold"
                      >
                        {item.value}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </AppCard>

          {sections.map(section => (
            <AppCard
              key={section.title}
              padding="lg"
              radius="xl"
              style={featureStyles.cardSurface}
              variant="elevated"
            >
              <View style={featureStyles.sectionBody}>
                <View style={featureStyles.infoHeroHeader}>
                  {section.icon ? (
                    <View style={featureStyles.infoSectionBadge}>
                      <AppIcon
                        color={colors.primary}
                        icon={section.icon}
                        size="sm"
                      />
                    </View>
                  ) : null}
                  <View style={featureStyles.infoTitleWrap}>
                    <AppText color="primaryDark" variant="body" weight="bold">
                      {section.title}
                    </AppText>
                  </View>
                </View>

                {(section.paragraphs ?? []).map(paragraph => (
                  <AppText
                    key={paragraph}
                    color="textSecondary"
                    style={featureStyles.infoBodyText}
                    variant="bodySmall"
                  >
                    {paragraph}
                  </AppText>
                ))}

                {section.bullets && section.bullets.length > 0 ? (
                  <View style={featureStyles.infoBulletList}>
                    {section.bullets.map(bullet => (
                      <View
                        key={bullet}
                        style={featureStyles.infoBulletRow}
                      >
                        <AppText
                          color="primary"
                          style={featureStyles.infoBulletDot}
                          variant="bodySmall"
                          weight="bold"
                        >
                          •
                        </AppText>
                        <AppText
                          color="textSecondary"
                          style={featureStyles.infoBulletText}
                          variant="bodySmall"
                        >
                          {bullet}
                        </AppText>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </AppCard>
          ))}

          {cta ? (
            <AppCard
              padding="lg"
              radius="xl"
              style={featureStyles.cardSurface}
              variant="elevated"
            >
              <View style={featureStyles.sectionBody}>
                <View style={featureStyles.infoTitleWrap}>
                  <AppText color="primaryDark" variant="body" weight="bold">
                    {cta.title}
                  </AppText>
                  <AppText
                    color="textSecondary"
                    style={featureStyles.infoBodyText}
                    variant="bodySmall"
                  >
                    {cta.description}
                  </AppText>
                </View>
                <AppButton
                  fullWidth
                  onPress={cta.onPress}
                  size="small"
                  testID={cta.testID}
                  title={cta.buttonLabel}
                  variant="primary"
                />
              </View>
            </AppCard>
          ) : null}

          <View style={featureStyles.infoFooterWrap}>
            <AppDivider />
            <AppText color="textSecondary" variant="caption">
              © {new Date().getFullYear()} VARDAAN. All rights reserved.
            </AppText>
            {footerLinks.length > 0 ? (
              <View style={featureStyles.infoFooterLinks}>
                {footerLinks.map(link => (
                  <Pressable
                    key={link.label}
                    accessibilityRole="link"
                    onPress={link.onPress}
                    style={featureStyles.infoFooterLinkButton}
                    testID={link.testID}
                  >
                    <AppText color="primary" variant="caption" weight="semibold">
                      {link.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </AppContainer>
    </View>
  );
}

export default PublicInfoScreen;
