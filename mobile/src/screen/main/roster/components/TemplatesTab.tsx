import React from 'react';
import { View } from 'react-native';
import {
  CalendarRange,
  Copy,
  Edit3,
  LayoutGrid,
  Plus,
  Power,
  Trash2,
} from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppText,
} from '../../../../components/common';
import type {
  RosterMatrixTemplateRecord,
  RosterTemplateRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatTime12h } from '../../../../utils';
import styles from '../styles';

export type TemplateKind = 'layouts' | 'matrices';

export interface TemplatesTabProps {
  templateKind: TemplateKind;
  templates: readonly RosterTemplateRecord[];
  matrixTemplates: readonly RosterMatrixTemplateRecord[];
  onChangeTemplateKind: (kind: TemplateKind) => void;
  onOpenNewTemplate: () => void;
  onOpenEditTemplate: (template: RosterTemplateRecord) => void;
  onDuplicateTemplate: (templateId: string) => void;
  onToggleTemplateStatus: (template: RosterTemplateRecord) => void;
  onDeleteTemplate: (template: RosterTemplateRecord) => void;
  onOpenNewMatrixTemplate: () => void;
  onOpenEditMatrixTemplate: (matrix: RosterMatrixTemplateRecord) => void;
  onToggleMatrixTemplateStatus?: (matrix: RosterMatrixTemplateRecord) => void;
  onDeleteMatrixTemplate: (matrix: RosterMatrixTemplateRecord) => void;
  onUseTemplateForRoster?: (template: RosterTemplateRecord) => void;
  onUseMatrixForRoster?: (matrix: RosterMatrixTemplateRecord) => void;
}

export function TemplatesTab({
  templateKind,
  templates,
  matrixTemplates,
  onChangeTemplateKind,
  onOpenNewTemplate,
  onOpenEditTemplate,
  onDuplicateTemplate,
  onToggleTemplateStatus,
  onDeleteTemplate,
  onOpenNewMatrixTemplate,
  onOpenEditMatrixTemplate,
  onToggleMatrixTemplateStatus,
  onDeleteMatrixTemplate,
  onUseTemplateForRoster,
  onUseMatrixForRoster,
}: TemplatesTabProps) {
  return (
    <View style={styles.sectionBody}>
      <View style={styles.rowBetweenWrap}>
        <View style={styles.flexText}>
          <AppText variant="h3" weight="bold">
            {templateKind === 'layouts'
              ? 'Roster Layout Templates'
              : 'Assigned Matrix Templates'}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {templateKind === 'layouts'
              ? 'Save reusable shift columns and duty-area layouts.'
              : 'Choose a roster layout and pre-assign staff for quick roster setup.'}
          </AppText>
        </View>
        <AppButton
          title={
            templateKind === 'layouts' ? 'Create Layout' : 'Create Matrix'
          }
          size="small"
          leftIcon={<AppIcon icon={Plus} size="sm" color={colors.white} />}
          onPress={
            templateKind === 'layouts'
              ? onOpenNewTemplate
              : onOpenNewMatrixTemplate
          }
          testID="templates-create-btn"
        />
      </View>

      <View style={styles.subTabsRow}>
        <AppButton
          title={`Roster Layouts (${templates.length})`}
          variant={templateKind === 'layouts' ? 'primary' : 'outline'}
          size="small"
          onPress={() => onChangeTemplateKind('layouts')}
          testID="templates-kind-layouts"
        />
        <AppButton
          title={`Assigned Matrices (${matrixTemplates.length})`}
          variant={templateKind === 'matrices' ? 'primary' : 'outline'}
          size="small"
          onPress={() => onChangeTemplateKind('matrices')}
          testID="templates-kind-matrices"
        />
      </View>

      {templateKind === 'layouts' ? (
        templates.length === 0 ? (
          <AppEmptyState
            icon={
              <AppIcon
                icon={LayoutGrid}
                size="xl"
                color={colors.textSecondary}
              />
            }
            title="No Roster Templates Created"
            description="Create reusable shift columns and duty-area templates for ICU, Nursing, or OPD."
            actionLabel="Create Layout Template"
            onAction={onOpenNewTemplate}
            testID="templates-layouts-empty"
          />
        ) : (
          <View style={styles.listStack}>
            {templates.map(tpl => (
              <AppCard
                key={tpl._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`template-card-${tpl._id}`}
              >
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="body" weight="bold">
                      {tpl.name}
                    </AppText>
                    {tpl.description ? (
                      <AppText variant="caption" color="textSecondary">
                        {tpl.description}
                      </AppText>
                    ) : null}
                  </View>
                  <AppBadge
                    label={tpl.isActive ? 'Active' : 'Inactive'}
                    variant={tpl.isActive ? 'success' : 'neutral'}
                  />
                </View>

                <View style={styles.badgeRow}>
                  {(tpl.columns || []).map(col => (
                    <AppBadge
                      key={col.id || col.title}
                      label={`${col.title} (${formatTime12h(col.startTime)}–${formatTime12h(col.endTime)})`}
                      variant="info"
                    />
                  ))}
                  <AppBadge
                    label={`${tpl.dutyAreas?.length ?? 0} Duty Areas`}
                    variant="neutral"
                  />
                </View>

                <View style={[styles.actionRow, styles.dividerRow]}>
                  {tpl.isActive && onUseTemplateForRoster ? (
                    <AppButton
                      title="Use Layout"
                      size="small"
                      leftIcon={
                        <AppIcon icon={Plus} size="sm" color={colors.white} />
                      }
                      onPress={() => onUseTemplateForRoster(tpl)}
                      testID={`template-use-${tpl._id}`}
                    />
                  ) : null}
                  <AppButton
                    title="Edit"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Edit3} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenEditTemplate(tpl)}
                    testID={`template-edit-${tpl._id}`}
                  />
                  <AppButton
                    title="Copy"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Copy} size="sm" color={colors.primary} />
                    }
                    onPress={() => onDuplicateTemplate(tpl._id)}
                    testID={`template-copy-${tpl._id}`}
                  />
                  <AppButton
                    title={tpl.isActive ? 'Deactivate' : 'Activate'}
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Power} size="sm" color={colors.primary} />
                    }
                    onPress={() => onToggleTemplateStatus(tpl)}
                    testID={`template-toggle-${tpl._id}`}
                  />
                  <AppButton
                    title="Delete"
                    variant="danger"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Trash2} size="sm" color={colors.white} />
                    }
                    onPress={() => onDeleteTemplate(tpl)}
                    testID={`template-delete-${tpl._id}`}
                  />
                </View>
              </AppCard>
            ))}
          </View>
        )
      ) : matrixTemplates.length === 0 ? (
        <AppEmptyState
          icon={
            <AppIcon
              icon={CalendarRange}
              size="xl"
              color={colors.textSecondary}
            />
          }
          title="No Matrix Templates Created"
          description="Combine a layout template with default staff assignments to reuse complete duty matrices."
          actionLabel="Create Matrix Template"
          onAction={onOpenNewMatrixTemplate}
          testID="templates-matrices-empty"
        />
      ) : (
        <View style={styles.listStack}>
          {matrixTemplates.map(matrix => {
            const layoutName =
              matrix.rosterTemplateName ||
              (typeof matrix.rosterTemplateId === 'object'
                ? matrix.rosterTemplateId?.name
                : '') ||
              'Custom Layout';
            const isMatrixActive = matrix.isActive !== false;

            return (
              <AppCard
                key={matrix._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`matrix-template-card-${matrix._id}`}
              >
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="body" weight="bold">
                      {matrix.name}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      Layout: {layoutName}
                    </AppText>
                    {matrix.description ? (
                      <AppText variant="caption" color="textSecondary">
                        {matrix.description}
                      </AppText>
                    ) : null}
                  </View>
                  <View style={styles.badgeRow}>
                    <AppBadge
                      label={isMatrixActive ? 'Active' : 'Inactive'}
                      variant={isMatrixActive ? 'success' : 'neutral'}
                    />
                    <AppBadge
                      label={`${matrix.assignments?.length ?? 0} Assigned`}
                      variant="info"
                    />
                  </View>
                </View>

                <View style={[styles.actionRow, styles.dividerRow]}>
                  {isMatrixActive && onUseMatrixForRoster ? (
                    <AppButton
                      title="Use Matrix"
                      size="small"
                      leftIcon={
                        <AppIcon icon={Plus} size="sm" color={colors.white} />
                      }
                      onPress={() => onUseMatrixForRoster(matrix)}
                      testID={`matrix-use-${matrix._id}`}
                    />
                  ) : null}
                  <AppButton
                    title="Edit"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Edit3} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenEditMatrixTemplate(matrix)}
                    testID={`matrix-edit-${matrix._id}`}
                  />
                  {onToggleMatrixTemplateStatus ? (
                    <AppButton
                      title={isMatrixActive ? 'Deactivate' : 'Activate'}
                      variant="outline"
                      size="small"
                      leftIcon={
                        <AppIcon icon={Power} size="sm" color={colors.primary} />
                      }
                      onPress={() => onToggleMatrixTemplateStatus(matrix)}
                      testID={`matrix-toggle-${matrix._id}`}
                    />
                  ) : null}
                  <AppButton
                    title="Delete"
                    variant="danger"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Trash2} size="sm" color={colors.white} />
                    }
                    onPress={() => onDeleteMatrixTemplate(matrix)}
                    testID={`matrix-delete-${matrix._id}`}
                  />
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}
