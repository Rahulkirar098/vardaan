import {
  Box,
  Chip,
  Grid,
  Stack,
} from '@mui/material';
import {
  AddRounded,
  CalendarMonthRounded,
  CopyAllRounded,
  DeleteOutlineRounded,
  EditOutlined,
  ScheduleRounded,
  ToggleOffRounded,
  ToggleOnRounded,
} from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import { rosterStyles as sx } from '../styles';
import {
  AppButton,
  AppText,
  EmptyState,
  GlassCard,
} from '../../../../components/common';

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
}) {
  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
        mb={2.5}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            {templateKind === 'layouts'
              ? 'Roster Layout Templates'
              : 'Assigned Matrix Templates'}
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            {templateKind === 'layouts'
              ? 'Save reusable shift columns and duty-area layouts.'
              : 'Choose a roster layout and assign staff in the matrix. The same assignments repeat across roster dates.'}
          </AppText>
        </Box>

        <AppButton
          variant="primary"
          size="small"
          startIcon={<AddRounded />}
          onClick={
            templateKind === 'layouts'
              ? onOpenNewTemplate
              : onOpenNewMatrixTemplate
          }
        >
          {templateKind === 'layouts'
            ? 'Create Layout Template'
            : 'Create Matrix Template'}
        </AppButton>
      </Stack>

      <Box sx={{ ...sx.subTabsWrap, mb: 2.5 }}>
        <AppButton
          variant={templateKind === 'layouts' ? 'primary' : 'text'}
          size="small"
          sx={sx.subTabBtn(templateKind === 'layouts')}
          onClick={() => onChangeTemplateKind('layouts')}
        >
          {`Roster Layouts (${templates.length})`}
        </AppButton>
        <AppButton
          variant={templateKind === 'matrices' ? 'primary' : 'text'}
          size="small"
          sx={sx.subTabBtn(templateKind === 'matrices')}
          onClick={() => onChangeTemplateKind('matrices')}
        >
          {`Assigned Matrices (${matrixTemplates.length})`}
        </AppButton>
      </Box>

      {templateKind === 'layouts' ? (
        templates.length === 0 ? (
          <GlassCard sx={sx.emptyCard}>
            <EmptyState
              icon={ScheduleRounded}
              title="No Roster Templates Created"
              description="Save time by creating reusable roster templates for ICU, Nursing, Emergency, etc."
              actionLabel="Create Layout Template"
              onAction={onOpenNewTemplate}
            />
          </GlassCard>
        ) : (
          <Grid container spacing={2.5}>
            {templates.map((t) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={t._id}>
                <GlassCard sx={sx.rosterCard}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={1.5}
                  >
                    <Box sx={{ minWidth: 0, pr: 1 }}>
                      <AppText variant="h6" sx={sx.cardTitle} noWrap>
                        {t.name}
                      </AppText>
                      {t.description && (
                        <AppText
                          variant="caption"
                          sx={{ color: colors.secondaryText, display: 'block', mt: 0.5 }}
                        >
                          {t.description}
                        </AppText>
                      )}
                    </Box>
                    <Chip
                      label={t.isActive ? 'Active' : 'Inactive'}
                      color={t.isActive ? 'success' : 'default'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>

                  <AppText variant="body2" sx={{ color: colors.secondaryText, mb: 2 }}>
                    Shift Columns: <strong>{t.columns?.length || 0}</strong> •
                    Duty Areas: <strong>{t.dutyAreas?.length || 0}</strong>
                  </AppText>

                  <Stack spacing={1} sx={{ mt: 'auto' }}>
                    {t.isActive && onUseTemplateForRoster && (
                      <AppButton
                        variant="primary"
                        size="small"
                        startIcon={<AddRounded />}
                        onClick={() => onUseTemplateForRoster(t)}
                        fullWidth
                      >
                        Create Roster with Layout
                      </AppButton>
                    )}
                    <Stack direction="row" spacing={1}>
                      <AppButton
                        variant="outlined"
                        size="small"
                        startIcon={<EditOutlined />}
                        onClick={() => onOpenEditTemplate(t)}
                        fullWidth
                      >
                        Edit
                      </AppButton>
                      <AppButton
                        variant="outlined"
                        size="small"
                        startIcon={<CopyAllRounded />}
                        onClick={() => onDuplicateTemplate(t._id)}
                        fullWidth
                      >
                        Copy
                      </AppButton>
                    </Stack>
                    <Stack direction="row" spacing={1}>
                      <AppButton
                        variant="secondary"
                        size="small"
                        startIcon={t.isActive ? <ToggleOffRounded /> : <ToggleOnRounded />}
                        onClick={() => onToggleTemplateStatus(t)}
                        fullWidth
                      >
                        {t.isActive ? 'Deactivate' : 'Activate'}
                      </AppButton>
                      <AppButton
                        variant="outlined"
                        color="danger"
                        size="small"
                        startIcon={<DeleteOutlineRounded />}
                        onClick={() => onDeleteTemplate(t)}
                        fullWidth
                      >
                        Delete
                      </AppButton>
                    </Stack>
                  </Stack>
                </GlassCard>
              </Grid>
            ))}
          </Grid>
        )
      ) : matrixTemplates.length === 0 ? (
        <GlassCard sx={sx.emptyCard}>
          <EmptyState
            icon={CalendarMonthRounded}
            title="No Assigned Matrix Templates"
            description="Choose a roster layout and assign staff once. The matrix can be reused across any roster date range."
            actionLabel="Create Matrix Template"
            onAction={onOpenNewMatrixTemplate}
          />
        </GlassCard>
      ) : (
        <Grid container spacing={2.5}>
          {matrixTemplates.map((matrix) => {
            const isMatrixActive = matrix.isActive !== false;
            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={matrix._id}>
                <GlassCard sx={sx.rosterCard}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={1}
                  >
                    <AppText variant="h6" sx={sx.cardTitle} noWrap>
                      {matrix.name}
                    </AppText>
                    <Chip
                      label={isMatrixActive ? 'Active' : 'Inactive'}
                      color={isMatrixActive ? 'success' : 'default'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>
                  {matrix.description && (
                    <AppText
                      variant="body2"
                      sx={{ color: colors.secondaryText, mt: 0.5 }}
                    >
                      {matrix.description}
                    </AppText>
                  )}
                  <AppText variant="body2" sx={{ color: colors.secondaryText, mt: 1.5, mb: 2 }}>
                    Layout: <strong>{matrix.rosterTemplateName}</strong>
                    <br />
                    Assigned duties: <strong>{matrix.assignments?.length || 0}</strong>
                  </AppText>
                  <Stack spacing={1} sx={{ mt: 'auto' }}>
                    {isMatrixActive && onUseMatrixForRoster && (
                      <AppButton
                        variant="primary"
                        size="small"
                        startIcon={<AddRounded />}
                        onClick={() => onUseMatrixForRoster(matrix)}
                        fullWidth
                      >
                        Create Roster with Matrix
                      </AppButton>
                    )}
                    <Stack direction="row" spacing={1}>
                      <AppButton
                        variant="outlined"
                        size="small"
                        startIcon={<EditOutlined />}
                        onClick={() => onOpenEditMatrixTemplate(matrix)}
                        fullWidth
                      >
                        Edit
                      </AppButton>
                      {onToggleMatrixTemplateStatus && (
                        <AppButton
                          variant="secondary"
                          size="small"
                          startIcon={
                            isMatrixActive ? <ToggleOffRounded /> : <ToggleOnRounded />
                          }
                          onClick={() => onToggleMatrixTemplateStatus(matrix)}
                          fullWidth
                        >
                          {isMatrixActive ? 'Deactivate' : 'Activate'}
                        </AppButton>
                      )}
                      <AppButton
                        variant="outlined"
                        color="danger"
                        size="small"
                        startIcon={<DeleteOutlineRounded />}
                        onClick={() => onDeleteMatrixTemplate(matrix)}
                        fullWidth
                      >
                        Delete
                      </AppButton>
                    </Stack>
                  </Stack>
                </GlassCard>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}
