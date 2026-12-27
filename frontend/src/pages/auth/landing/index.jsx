import { Link as RouterLink } from "react-router-dom";
import {
  AppBar,
  Box,
  Stack,
  Toolbar,
} from "@mui/material";

import { colors, radius, shadows } from "../../../theme";
import {
  AssignmentTurnedInRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  GroupsRounded,
  LocalHospitalRounded,
  MeetingRoomRounded,
  ScheduleRounded,
  ShieldRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { AppButton, AppContainer, AppText } from '../../../components/common';

const capabilities = [
  {
    icon: GroupsRounded,
    title: "HR & Employee Management",
    text: "Create staff profiles, invite team members and keep employee information organized in one place.",
  },
  {
    icon: CalendarMonthRounded,
    title: "Smart Duty Rosters",
    text: "Prepare, review and publish staff schedules with clear shift and duty assignments.",
  },
  {
    icon: ScheduleRounded,
    title: "Attendance Tracking",
    text: "Keep attendance information connected to your workforce and daily operations.",
  },
  {
    icon: AssignmentTurnedInRounded,
    title: "Leave Management",
    text: "Manage leave requests through a structured review and approval workflow.",
  },
  {
    icon: MeetingRoomRounded,
    title: "Hospital Structure",
    text: "Organize floors, wards, units and rooms to reflect the way your hospital works.",
  },
  {
    icon: ShieldRounded,
    title: "Roles & Permissions",
    text: "Give administrators, HR teams and staff access that matches their responsibilities.",
  },
];

const workflow = [
  [
    "01",
    "Set up your hospital",
    "Create your hospital profile and establish your workspace.",
  ],
  [
    "02",
    "Bring your team together",
    "Invite HR members and build employee profiles.",
  ],
  [
    "03",
    "Organize hospital operations",
    "Set up your hospital structure and workforce details.",
  ],
  [
    "04",
    "Plan and manage every shift",
    "Create rosters, manage leave requests and coordinate daily staffing.",
  ],
];

const Brand = ({ inverse = false }) => (
  <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: `${radius.md}px`,
        background: inverse ? colors.white : colors.primary,
        color: inverse ? colors.primary : colors.white,
        display: "grid",
        placeItems: "center",
        fontWeight: 700,
        fontSize: 19,
        letterSpacing: "-0.06em",
      }}
    >
      V
    </Box>
    <Stack spacing={0}>
      <AppText
        sx={{
          fontWeight: 700,
          fontSize: 18,
          letterSpacing: "-0.035em",
          lineHeight: 1.1,
          color: inverse ? colors.white : colors.textPrimary,
        }}
      >
        VARDAAN
      </AppText>
      <AppText
        sx={{
          color: inverse ? "rgba(255,255,255,.58)" : colors.textSecondary,
          fontWeight: 700,
          letterSpacing: 1.05,
          fontSize: 8.5,
          lineHeight: 1.5,
        }}
      >
        HOSPITAL MANAGEMENT
      </AppText>
    </Stack>
  </Stack>
);

const SectionEyebrow = ({ children }) => (
  <AppText
    component="div"
    sx={{
      color: colors.info,
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: 1.55,
      textTransform: "uppercase",
    }}
  >
    {children}
  </AppText>
);

const Landing = () => (
  <Box
    sx={{
      minHeight: "100vh",
      bgcolor: colors.surfaceGreen,
      color: colors.textPrimary,
      overflow: "hidden",
    }}
  >
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        borderRadius: 0,
        bgcolor: colors.glass.surfaceStrong,
        backgroundImage: colors.glass.surfaceGradient,
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        borderBottom: `1px solid ${colors.glass.borderOuter}`,
        boxShadow: "0 4px 20px -6px rgba(32, 38, 61, 0.08)",
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1200,
          width: "100%",
          mx: "auto",
          px: { xs: 2, md: 4 },
          minHeight: { xs: 66, md: 76 },
        }}
      >
        <Box sx={{ flexGrow: 1 }}>
          <Brand />
        </Box>
        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 2 }}
          sx={{ alignItems: "center" }}
        >
          <Box
            component="a"
            href="#platform"
            sx={{
              display: { xs: "none", sm: "block" },
              color: colors.textSecondary,
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
              "&:hover": { color: colors.primary },
            }}
          >
            Platform
          </Box>
          <Box
            component="a"
            href="#how-it-works"
            sx={{
              display: { xs: "none", sm: "block" },
              color: colors.textSecondary,
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
              "&:hover": { color: colors.primary },
            }}
          >
            How it works
          </Box>
          <AppButton
            component={RouterLink}
            to="/login"
            variant="text"
            sx={{ color: colors.primary, minWidth: 0 }}
          >
            Sign in
          </AppButton>
          {/* <AppButton
            component={RouterLink}
            to="/register"
            variant="primary"
            endIcon={<ArrowForwardRounded />}
            sx={{
              borderRadius: "10px",
              px: { xs: 1.5, sm: 2.2 },
              whiteSpace: "nowrap",
            }}
          >
            Get started
          </AppButton> */}
        </Stack>
      </Toolbar>
    </AppBar>

    <Box
      sx={{
        position: "relative",
        background: `radial-gradient(circle at 82% 26%, ${colors.glass.pinkGlow}, transparent 36%), radial-gradient(circle at 18% 72%, ${colors.glass.greenGlow}, transparent 38%), ${colors.glass.canvas}`,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 440,
          height: 440,
          borderRadius: "50%",
          border: `1px solid ${colors.primaryLight}`,
          right: "-180px",
          top: "-170px",
          pointerEvents: "none",
        }}
      />
      <AppContainer
        maxWidth="lg"
        sx={{
          pt: { xs: 8, md: 12 },
          pb: { xs: 8, md: 13 },
          position: "relative",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.02fr .98fr" },
            gap: { xs: 6, md: 7 },
            alignItems: "center",
          }}
        >
          <Stack spacing={3} sx={{ maxWidth: 600 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                width: "fit-content",
                px: 1.5,
                py: 0.8,
                border: `1px solid ${colors.border}`,
                borderRadius: 99,
                bgcolor: "rgba(255,255,255,.78)",
              }}
            >
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: colors.success,
                }}
              />
              <AppText
                sx={{
                  color: colors.primary,
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 1.1,
                }}
              >
                ONE WORKSPACE. BETTER HOSPITAL OPERATIONS.
              </AppText>
            </Box>
            <AppText
              component="h1"
              sx={{
                fontSize: { xs: 39, sm: 50, md: 59 },
                lineHeight: 1.06,
                letterSpacing: "-.055em",
                fontWeight: 700,
                color: colors.primary,
              }}
            >
              Bring your hospital team and operations{" "}
              <Box component="span" sx={{ color: colors.info }}>
                together.
              </Box>
            </AppText>
            <AppText
              sx={{
                fontSize: { xs: 16, md: 18 },
                lineHeight: 1.75,
                color: colors.textSecondary,
                maxWidth: 540,
              }}
            >
              VARDAAN helps hospitals manage people, duty rosters, attendance,
              leave and hospital structure through one connected platform.
            </AppText>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ pt: 1 }}
            >
              {/* <AppButton
                component={RouterLink}
                to="/register"
                variant="primary"
                size="large"
                endIcon={<ArrowForwardRounded />}
                sx={{ borderRadius: "11px", px: 2.7, py: 1.35 }}
              >
                Create your workspace
              </AppButton> */}
              <AppButton
                component={RouterLink}
                to="/login"
                variant="outlined"
                size="large"
                sx={{
                  borderRadius: `${radius.md}px`,
                  px: 2.7,
                  py: 1.35,
                  borderColor: colors.primary,
                  color: colors.primary,
                }}
              >
                Sign in to VARDAAN
              </AppButton>
            </Stack>
            <Stack
              direction="row"
              spacing={2.5}
              sx={{ pt: 1, flexWrap: "wrap", rowGap: 1 }}
            >
              {[
                "Role-based access",
                "Connected workflows",
                "Built for hospital teams",
              ].map((item) => (
                <Stack
                  key={item}
                  direction="row"
                  spacing={0.7}
                  sx={{ alignItems: "center" }}
                >
                  <CheckCircleRounded sx={{ fontSize: 16, color: colors.success }} />
                  <AppText
                    sx={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: 600 }}
                  >
                    {item}
                  </AppText>
                </Stack>
              ))}
            </Stack>
          </Stack>

          <Box
            sx={{
              position: "relative",
              maxWidth: 550,
              width: "100%",
              mx: "auto",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                inset: "9% -5% -7% 9%",
                borderRadius: "30px",
                bgcolor: colors.primaryLight,
                transform: "rotate(4deg)",
              }}
            />
            <Box
              sx={{
                position: "relative",
                bgcolor: colors.glass.surfaceStrong,
                backgroundImage: colors.glass.elevatedGradient,
                backdropFilter: "blur(22px) saturate(180%)",
                WebkitBackdropFilter: "blur(22px) saturate(180%)",
                border: `1px solid ${colors.glass.border}`,
                borderRadius: `${radius.xl}px`,
                p: { xs: 2, sm: 2.6 },
                boxShadow: shadows.glassModal,
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ pb: 2.2, borderBottom: `1px solid ${colors.borderSoft}` }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 29,
                      height: 29,
                      borderRadius: `${radius.sm}px`,
                      bgcolor: colors.primaryLight,
                      color: colors.primary,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <LocalHospitalRounded sx={{ fontSize: 17 }} />
                  </Box>
                  <Box>
                    <AppText
                      sx={{ fontSize: 12, fontWeight: 700, color: colors.textPrimary }}
                    >
                      Hospital workspace
                    </AppText>
                    <AppText sx={{ fontSize: 9.5, color: colors.textDisabled }}>
                      Operations overview
                    </AppText>
                  </Box>
                </Stack>
                <Box
                  sx={{
                    px: 1.1,
                    py: 0.5,
                    borderRadius: 99,
                    bgcolor: colors.successLight,
                    color: colors.success,
                    fontSize: 9,
                    fontWeight: 700,
                  }}
                >
                  LIVE OVERVIEW
                </Box>
              </Stack>
              <AppText
                sx={{
                  mt: 2.2,
                  mb: 1.3,
                  fontSize: 12,
                  fontWeight: 700,
                  color: colors.primary,
                }}
              >
                Your workforce at a glance
              </AppText>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 1,
                }}
              >
                {[
                  ["Employees", "248", "+12 this month"],
                  ["On duty", "36", "Across all shifts"],
                  ["Pending leave", "08", "Needs review"],
                ].map(([label, value, note]) => (
                  <Box
                    key={label}
                    sx={{
                      p: 1.3,
                      borderRadius: `${radius.md}px`,
                      bgcolor: colors.surfaceGreen,
                      border: `1px solid ${colors.borderSoft}`,
                    }}
                  >
                    <AppText
                      sx={{ fontSize: 9.5, color: colors.textSecondary, fontWeight: 600 }}
                    >
                      {label}
                    </AppText>
                    <AppText
                      sx={{
                        fontSize: 23,
                        lineHeight: 1.4,
                        fontWeight: 700,
                        color: colors.primary,
                      }}
                    >
                      {value}
                    </AppText>
                    <AppText sx={{ fontSize: 8.5, color: colors.textDisabled }}>
                      {note}
                    </AppText>
                  </Box>
                ))}
              </Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mt: 2.5, mb: 1.2 }}
              >
                <AppText
                  sx={{ fontSize: 11, fontWeight: 700, color: colors.primary }}
                >
                  Today&apos;s shift coverage
                </AppText>
                <AppText sx={{ fontSize: 9, color: colors.textDisabled }}>
                  Sample preview
                </AppText>
              </Stack>
              {[
                ["Morning shift", "18 staff", "75%", colors.primary],
                ["Evening shift", "12 staff", "55%", colors.info],
                ["Night shift", "06 staff", "35%", colors.success],
              ].map(([label, count, width, color]) => (
                <Box key={label} sx={{ mb: 1.45 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    sx={{ mb: 0.55 }}
                  >
                    <AppText
                      sx={{ fontSize: 9.5, color: colors.textSecondary, fontWeight: 600 }}
                    >
                      {label}
                    </AppText>
                    <AppText sx={{ fontSize: 9.5, color: colors.textSecondary }}>
                      {count}
                    </AppText>
                  </Stack>
                  <Box
                    sx={{
                      height: 6,
                      borderRadius: 99,
                      bgcolor: colors.primaryLight,
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        width,
                        height: "100%",
                        borderRadius: 99,
                        bgcolor: color,
                      }}
                    />
                  </Box>
                </Box>
              ))}
              <Box
                sx={{
                  mt: 2,
                  p: 1.4,
                  borderRadius: `${radius.md}px`,
                  bgcolor: colors.surfaceGreen,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.2,
                }}
              >
                <Box
                  sx={{
                    width: 31,
                    height: 31,
                    borderRadius: `${radius.sm}px`,
                    bgcolor: colors.primaryLight,
                    color: colors.primary,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <TrendingUpRounded sx={{ fontSize: 18 }} />
                </Box>
                <Box>
                  <AppText
                    sx={{ fontSize: 10, color: colors.primary, fontWeight: 700 }}
                  >
                    A more connected workplace
                  </AppText>
                  <AppText sx={{ fontSize: 9, color: colors.textSecondary }}>
                    People, schedules and operations in sync
                  </AppText>
                </Box>
              </Box>
            </Box>
            <Box
              sx={{
                position: "absolute",
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 1,
                bottom: -23,
                left: -28,
                px: 1.7,
                py: 1.2,
                borderRadius: `${radius.md}px`,
                bgcolor: colors.glass.surfaceStrong,
                backgroundImage: colors.glass.elevatedGradient,
                backdropFilter: "blur(18px) saturate(180%)",
                WebkitBackdropFilter: "blur(18px) saturate(180%)",
                boxShadow: shadows.glassHover,
                border: `1px solid ${colors.glass.border}`,
              }}
            >
              <Box
                sx={{
                  width: 29,
                  height: 29,
                  borderRadius: `${radius.sm}px`,
                  bgcolor: colors.successLight,
                  color: colors.success,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <CheckCircleRounded sx={{ fontSize: 17 }} />
              </Box>
              <Box>
                <AppText
                  sx={{ fontSize: 10, fontWeight: 700, color: colors.textPrimary }}
                >
                  One connected platform
                </AppText>
                <AppText sx={{ fontSize: 8.5, color: colors.textDisabled }}>
                  Designed for care teams
                </AppText>
              </Box>
            </Box>
          </Box>
        </Box>
      </AppContainer>
    </Box>

    <AppContainer id="platform" maxWidth="lg" sx={{ py: { xs: 8, md: 11 } }}>
      <Stack
        spacing={1.4}
        sx={{ textAlign: "center", maxWidth: 650, mx: "auto", mb: 5 }}
      >
        <SectionEyebrow>THE VARDAAN PLATFORM</SectionEyebrow>
        <AppText
          component="h2"
          sx={{
            fontSize: { xs: 28, md: 38 },
            lineHeight: 1.15,
            letterSpacing: "-.04em",
            fontWeight: 700,
            color: colors.primary,
          }}
        >
          The essentials of hospital workforce management, in one place.
        </AppText>
        <AppText sx={{ color: colors.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          Bring your core administrative workflows into one organized
          workspace—so your teams can spend less time coordinating and more time
          supporting care.
        </AppText>
      </Stack>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2,1fr)",
            lg: "repeat(3,1fr)",
          },
          gap: 2,
        }}
      >
        {capabilities.map(({ icon: Icon, title, text }) => (
          <Box
            key={title}
            sx={{
              p: 2.7,
              minHeight: 190,
              borderRadius: `${radius.lg}px`,
              border: `1px solid ${colors.glass.borderOuter}`,
              bgcolor: colors.glass.surface,
              backgroundImage: colors.glass.surfaceGradient,
              backdropFilter: "blur(18px) saturate(165%)",
              WebkitBackdropFilter: "blur(18px) saturate(165%)",
              boxShadow: shadows.glass,
              transition: "transform .2s ease, box-shadow .2s ease, background-color .2s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                bgcolor: colors.glass.surfaceHover,
                boxShadow: shadows.glassHover,
              },
            }}
          >
            <Box
              sx={{
                width: 43,
                height: 43,
                borderRadius: `${radius.md}px`,
                bgcolor: colors.primaryLight,
                color: colors.primary,
                display: "grid",
                placeItems: "center",
                mb: 2,
              }}
            >
              <Icon sx={{ fontSize: 22 }} />
            </Box>
            <AppText
              sx={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, mb: 0.8 }}
            >
              {title}
            </AppText>
            <AppText
              sx={{ fontSize: 12.5, lineHeight: 1.75, color: colors.textSecondary }}
            >
              {text}
            </AppText>
          </Box>
        ))}
      </Box>
    </AppContainer>

    <Box
      id="how-it-works"
      sx={{
        bgcolor: colors.primary,
        color: colors.white,
        py: { xs: 8, md: 10 },
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 400,
          height: 400,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.08)",
          right: "-150px",
          top: "-210px",
        }}
      />
      <AppContainer maxWidth="lg" sx={{ position: "relative" }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: ".85fr 1.15fr" },
            gap: { xs: 4, md: 8 },
          }}
        >
          <Stack spacing={2}>
            <AppText
              sx={{
                color: colors.primaryLight,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.5,
              }}
            >
              GETTING STARTED
            </AppText>
            <AppText
              component="h2"
              sx={{
                fontSize: { xs: 29, md: 39 },
                lineHeight: 1.14,
                fontWeight: 700,
                letterSpacing: "-.04em",
              }}
            >
              A clear path from setup to smoother operations.
            </AppText>
            <AppText
              sx={{
                color: "rgba(255,255,255,.65)",
                fontSize: 14,
                lineHeight: 1.8,
                maxWidth: 390,
              }}
            >
              Start with your hospital profile, bring in your team and build the
              workflows that support your day-to-day operations.
            </AppText>
            <Box sx={{ pt: 1 }}>
              {/* <AppButton
                component={RouterLink}
                to="/register"
                variant="primary"
                endIcon={<ArrowOutwardRounded />}
                sx={{
                  bgcolor: colors.primaryLight,
                  color: colors.primaryDark,
                  "&:hover": { bgcolor: colors.border },
                  borderRadius: "10px",
                }}
              >
                Get started with VARDAAN
              </AppButton> */}
            </Box>
          </Stack>
          <Stack spacing={0}>
            {workflow.map(([number, title, text], index) => (
              <Box
                key={number}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "48px 1fr",
                  gap: 2,
                  py: 2.1,
                  borderBottom:
                    index === workflow.length - 1
                      ? "none"
                      : "1px solid rgba(255,255,255,.13)",
                }}
              >
                <AppText
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: colors.primaryLight,
                    pt: 0.3,
                  }}
                >
                  {number}
                </AppText>
                <Box>
                  <AppText sx={{ fontSize: 16, fontWeight: 700, mb: 0.5 }}>
                    {title}
                  </AppText>
                  <AppText
                    sx={{
                      fontSize: 12.5,
                      color: "rgba(255,255,255,.65)",
                      lineHeight: 1.7,
                    }}
                  >
                    {text}
                  </AppText>
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      </AppContainer>
    </Box>

    <AppContainer maxWidth="lg" sx={{ py: { xs: 7, md: 9 } }}>
      <Box
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: `${radius.xl}px`,
          bgcolor: colors.primaryLight,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 3,
        }}
      >
        <Box sx={{ maxWidth: 620 }}>
          <SectionEyebrow>READY WHEN YOU ARE</SectionEyebrow>
          <AppText
            component="h2"
            sx={{
              mt: 1,
              fontSize: { xs: 25, md: 32 },
              lineHeight: 1.2,
              fontWeight: 700,
              letterSpacing: "-.035em",
              color: colors.primary,
            }}
          >
            Make your hospital workflows work better together.
          </AppText>
          <AppText
            sx={{ mt: 1, color: colors.textSecondary, fontSize: 13.5, lineHeight: 1.7 }}
          >
            Set up your VARDAAN workspace and bring your hospital team onto one
            platform.
          </AppText>
        </Box>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.2}
          sx={{ width: { xs: "100%", md: "auto" } }}
        >
          {/* <AppButton
            component={RouterLink}
            to="/register"
            variant="primary"
            endIcon={<ArrowForwardRounded />}
            sx={{ borderRadius: "10px", whiteSpace: "nowrap" }}
          >
            Create workspace
          </AppButton> */}
          <AppButton
            component={RouterLink}
            to="/login"
            variant="outlined"
            sx={{
              borderRadius: `${radius.md}px`,
              borderColor: colors.primary,
              color: colors.primary,
            }}
          >
            Sign in
          </AppButton>
        </Stack>
      </Box>
    </AppContainer>

    <Box sx={{ borderTop: `1px solid ${colors.borderSoft}`, bgcolor: colors.surface }}>
      <AppContainer maxWidth="lg" sx={{ py: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
        >
          <Brand />
          <AppText sx={{ fontSize: 11, color: colors.textDisabled }}>
            © {new Date().getFullYear()} VARDAAN. Hospital management,
            connected.
          </AppText>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Box
              component={RouterLink}
              to="/about"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              About Us
            </Box>
            <Box
              component={RouterLink}
              to="/privacy"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Privacy Policy
            </Box>
            <Box
              component={RouterLink}
              to="/terms"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Terms & Policies
            </Box>
            <Box
              component={RouterLink}
              to="/delete-account"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Account Deletion
            </Box>
            <Box
              component={RouterLink}
              to="/login"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Sign in
            </Box>
            {/* <Box
              component={RouterLink}
              to="/register"
              sx={{
                color: colors.textSecondary,
                fontSize: 11,
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Get started
            </Box> */}
          </Stack>
        </Stack>
      </AppContainer>
    </Box>
  </Box>
);

export default Landing;
