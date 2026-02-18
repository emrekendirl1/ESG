# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ESG (Environmental, Social, Governance) Building Management System - A React application for scoring and managing buildings based on ESG criteria. Turkish language UI.

## Commands

```bash
npm start          # Development server at http://localhost:3000
npm run build      # Production build to /build
npm test           # Run tests in watch mode
```

## Environment Variables

```
REACT_APP_API_BASE              # Backend API URL (default: http://localhost:5029/api/Esg)
REACT_APP_OPEN_CHARGE_MAP_API_KEY  # Open Charge Map API key (EV charging hook)
REACT_APP_OPEN_CHARGE_MAP_BASE     # Open Charge Map base URL
```

## Architecture

### Application Structure
```
App.js (ToastProvider + AuthProvider + Router)
  ↓
AppRoutes (auth guard + route config)
  ↓
[Dashboard, DetailView, FormView, ReportView, Login/Register]
```

### Data Flow
```
Backend API (localhost:5029/api/Esg)
  ↓
useBuildings.js (state + CRUD via api.js)
  ↓
App.js (routing + auth integration)
  ↓
Views (receive buildings as props)
  ↓
scoreCalculations.js + esgScoringEngine.js (compute scores/percentages)
```

### Key Patterns

**API Layer** (`utils/api.js`):
- REST backend at `REACT_APP_API_BASE` (default `http://localhost:5029/api/Esg`)
- Endpoints: `GetAll`, `Create` (POST), `Update` (PUT), `Remove?esgId=` (DELETE)
- ESG History: separate `/api/EsgHistory/GetByEsgId?esgId=` endpoint
- JSON fields (scores, electricityData, etc.) are serialized as strings for the API and parsed back on read via `parseBuilding()`/`serializeBuilding()`
- Backend computes and returns ESG scores: `overallScore`, `overallGrade`, `environmentScore`, `socialScore`, `governanceScore`, `dataCompletionPercent`, `lastCalculated`

**Authentication System** (`hooks/useAuth.js`):
- Context-based auth with `AuthProvider` wrapping app in [App.js:466](src/App.js#L466)
- Auto-creates demo user on first load (`demo@esg.com` / `demo123`)
- LocalStorage keys: `esg_auth` (current session), `esg_users` (all users)
- `useAuth()` hook provides: `{user, isAuthenticated, loading, login, register, logout, updateProfile}`

**State Management** (`hooks/useBuildings.js`):
- Single source of truth for buildings. Loads from backend API on mount
- Auto-generates consumption data on `addBuilding()` via utility functions
- Merges backend-computed ESG scores with frontend building data after API calls
- CRUD methods: `addBuilding`, `updateBuilding`, `deleteBuilding`, `getBuildingById`
- Uses `useToast()` for success/error notifications on all operations

**Toast System** (`hooks/useToast.js`):
- Context-based notification system via `ToastProvider` (outermost wrapper in App.js)
- `useToast()` provides: `{success, error, warning, info}` - each takes a message string
- Auto-dismisses after 5 seconds

**URL Routing**: React Router v7 with Turkish URLs (configured in [App.js:398](src/App.js#L398))
- `/` - Dashboard (main view)
- `/bina/:id` - Building detail
- `/bina/:id/rapor` - Professional ESG report for building (print/PDF)
- `/yeni-bina` - New building form
- `/bina-duzenle/:id` - Edit building form
- Auth guard redirects to Login/Register if `!isAuthenticated`

**Building Data Structure**:
```javascript
{
  id, name, type, address, latitude, longitude, area, floors, year,
  scores: { "ENV-E01": "A", ... },           // ESG parameter responses
  documents: { "ENV-E01": File, ... },       // Uploaded documents
  energyData: {...},                         // Auto-generated (electricityData.js)
  airQualityData: {...},                     // Custom inputs (useAirQuality hook)
  emergencyAccessData: {...},                // Custom inputs (useEmergencyAccess hook)
  publicTransportData: {...},                // Custom inputs (usePublicTransport hook)
  evChargingData: {...},                     // EV charging stations (useEvCharging hook)
  mobileSignalData: {...},                   // Mobile signal quality (useMobileSignal hook)
  internetInfraData: {...},                  // Internet infrastructure (useInternetInfra hook)
  zoningData: {...},                         // Zoning compliance (useZoningCompliance hook)
  greenAreaData: {...},                      // Green area proximity (useGreenArea hook)
  schoolData: {...},                         // School proximity (useSchoolProximity hook)
  electricityData: {...},                    // Generated time-series (yearly -> monthly arrays)
  waterData: {...},                          // Generated time-series (yearly -> monthly arrays)
  emissionsData: {...},                      // Generated time-series (yearly -> monthly arrays)
  climateRiskData: {                         // Auto-generated climate risk scores
    overall: 43,                             // Overall risk score (0-100)
    risks: { 'flood-pluvial', 'flood-river', 'flood-coastal', 'water-stress',
             'drought', 'heat-extreme', 'cold-extreme', 'wildfire', 'cyclone', 'composite' },
    lastUpdated: "2025-01-01T00:00:00.000Z"
  },
  // Backend-computed fields:
  overallScore, overallGrade, environmentScore, socialScore, governanceScore,
  dataCompletionPercent, lastCalculated
}
```

**ESG Parameters** (`constants/esgData.js`):
- 252 parameters across 3 sections: ÇEVRESEL, SOSYAL, YÖNETİŞİM
- Structure: `esgParameters[section].categories[categoryName][params]`
- Each param: `{code, name, description, maxScore, options, priority, requiresDocument?, hasEnergyInput?, hasCalculatorInput?, calculatorType?}`
- Pre-defined option sets: `UYGUNLUK`, `VAR_YOK`, `KAPSAMLI`, `BELGE_DURUMU`, `RISK_SEVIYESI`, `MESAFE`
- `demoBuildings` array at the bottom provides pre-populated test data

**Score Calculations** (`utils/scoreCalculations.js`):
- `calculateScores(building)` → `{scores, maxScores, percentages}` for all 3 ESG sections + total
- `getScoreFromValue(code, value)` → looks up score for a parameter response
- `getScoreColor(pct)` → color based on percentage (red→yellow→green)
- `getScoreLevel(pct)` → letter grade A-E
- `getCompletionStats(scores)` → `{filled, total, percentage}` of form completion

**ESG Scoring Engine v2** (`utils/esgScoringEngine.js`):
- Advanced scoring algorithm based on GRESB, MSCI, EU Taxonomy, CRREM, TCFD standards
- Section weights: ÇEVRESEL 40%, SOSYAL 30%, YÖNETİŞİM 30%
- Features: category materiality weights by building type, priority multipliers, critical parameter penalties, certificate bonuses, data quality adjustments, risk-adjusted scoring
- Outputs normalized 0-100 scores

**Data Generation** (`utils/electricityData.js`, `waterData.js`, `emissionsData.js`, `climateRiskData.js`):
- Auto-generates realistic time-series consumption data for new buildings
- Auto-generates climate risk scores based on building type and location
- Based on building properties (area, type, floors)
- Called automatically in `useBuildings.addBuilding()`

**Geospatial Analysis Hooks** (all use OpenStreetMap Overpass API + Nominatim, no API key required except EV charging):
- `useEvCharging` - EV charging station proximity (Open Charge Map API, requires key)
- `useMobileSignal` - Mobile signal quality estimation → SOC-DG02
- `useInternetInfra` - Internet infrastructure quality → SOC-DG01
- `useZoningCompliance` - Zoning/land-use compatibility analysis
- `useGreenArea` - Park/green area proximity → SOC-SI04
- `useSchoolProximity` - School/education facility proximity → SOC-SI02
- `usePublicTransport` - Public transport proximity inputs
- `useEmergencyAccess` - Emergency access distance inputs

**Parameter Template System** (`components/Templates/`):
- Specialized input forms for different ESG parameter categories
- `getTemplateForParameter(code)` → returns appropriate template component based on parameter code
- 8 templates: EnergyEfficiency, RenewableEnergy, Emissions, WaterManagement, Certificate, ClimateRisk, Safety, GovernanceCompliance

**Calculator System** (`components/Calculators/`):
- 24 specialized calculator components for technical ESG parameter assessments
- Uses Turkish building standards (TS 825, BEP-TR) from `constants/calculatorConstants.js`
- Constants include: PEF factors, 4 climate zones with U-value requirements, COP ranges, emission factors
- Shared UI: `CalculatorWrapper` (layout + sections), `GaugeChart` (performance visualization), `PerformanceBadge` (rating display)
- Parameters with `hasCalculatorInput: true` and `calculatorType` link to specific calculators

**PDF Generation** (`utils/pdfFormUtils.js`):
- Creates fillable PDF templates for all 252 ESG parameters using pdf-lib
- `createFillablePdfTemplate()` → generates downloadable PDF form

### Component Organization

- **Auth/**: Login, Register components
- **Dashboard/**: Main dashboard with StatsCards, ChartsSection, building grid
- **Charts/**: Visualizations using recharts (BarChart, RadarChart, DonutChart, ComparisonTable)
- **DetailView/**: Single building detail with all ESG parameters and "Rapor Oluştur" button
- **FormView/**: Add/edit building form with tabbed ESG sections
- **ImportModal/**: Modal for importing building data from JSON/Excel
- **Templates/**: 8 specialized parameter input forms
- **Calculators/**: 24 technical calculator components with shared UI primitives
- **Views/**: Specialized analytics views (ReportView, ClimateRiskView, PortfolioSummaryView, MapView, TrendView, etc.)
- **Sidebar/**: Navigation sidebar for Dashboard
- **BuildingCard.js**: Standalone building card component used in Dashboard grid

### Custom Hooks

- `useBuildings` - Building CRUD via backend API + state management
- `useAuth` - Authentication state + methods (context-based)
- `useToast` - Toast notification system (context-based)
- `useEnergyData` - Energy consumption input forms
- `useAirQuality` - Air quality data management
- `useEmergencyAccess` - Emergency access distance inputs
- `usePublicTransport` - Public transport proximity inputs
- `useEvCharging` - EV charging station proximity (external API)
- `useMobileSignal` - Mobile signal quality estimation
- `useInternetInfra` - Internet infrastructure quality
- `useZoningCompliance` - Zoning/land-use compliance
- `useGreenArea` - Green area/park proximity
- `useSchoolProximity` - School/education proximity

### Styling

All styling is inline JavaScript objects - no CSS modules or styled-components. Dark theme with gradient backgrounds (`#0f172a` to `#1e293b`).

### Key Libraries

- **react 19 + react-router-dom v7**: Client-side routing with Turkish URLs
- **recharts v3**: Chart visualizations (bar, radar, donut, line charts)
- **pdf-lib**: PDF form generation for data export
- **papaparse**: CSV parsing for data import
- **xlsx** (devDependency): Excel file handling for import/export

### Data Persistence

- **Buildings**: Backend API at `REACT_APP_API_BASE` (REST CRUD)
- **Auth**: `esg_auth` localStorage key - Current user session (without password)
- **Users**: `esg_users` localStorage key - All registered users
- **Utility**: `clear-storage.html` at project root can reset all localStorage data in browser
