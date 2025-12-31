import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useExpenseMappingInit } from '@/hooks/useExpenseMappingInit'
import LoginPage from '@/pages/LoginPage'
import DashboardLayout from '@/layouts/DashboardLayout'
import HomePage from '@/pages/HomePage'
import UploadPage from '@/pages/UploadPage'
import InvoiceListPage from '@/pages/InvoiceListPage'
import InvoiceDetailPage from '@/pages/InvoiceDetailPage'
import ExceptionPage from '@/pages/ExceptionPage'
import RuleConfigPage from '@/pages/RuleConfigPage'
import RuleCategoryPage from '@/pages/RuleCategoryPage'
import UserManagePage from '@/pages/UserManagePage'
import UserAccountPage from '@/pages/UserAccountPage'
import UserAccountFormPage from '@/pages/UserAccountFormPage'
import UserRolePage from '@/pages/UserRolePage'
import UserRoleFormPage from '@/pages/UserRoleFormPage'
import RecordQueryPage from './pages/RecordQueryPage';
import StatisticsPage from './pages/StatisticsPage';
import RiskEnterprisePage from './pages/RiskEnterprisePage';
import RiskEnterpriseFormPage from './pages/RiskEnterpriseFormPage';
import RiskEnterpriseDetailPage from './pages/RiskEnterpriseDetailPage';
import RuleFormPage from './pages/RuleFormPage';
import RuleCategoryFormPage from './pages/RuleCategoryFormPage';
import ExpenseCategoryPage from './pages/ExpenseCategoryPage';
import ExpenseCategoryFormPage from './pages/ExpenseCategoryFormPage';
import ExpenseMappingPage from './pages/ExpenseMappingPage';
import ExpenseMappingFormPage from './pages/ExpenseMappingFormPage';
import TaxRegulationPage from './pages/TaxRegulationPage';
import TaxRegulationFormPage from './pages/TaxRegulationFormPage';
import TaxRegulationDetailPage from './pages/TaxRegulationDetailPage';
import InvoiceCollectionPage from './pages/InvoiceCollectionPage';
import InvoiceCollectionDetailPage from './pages/InvoiceCollectionDetailPage';
import InvoiceContentRiskPage from './pages/InvoiceContentRiskPage';
import WhitelistManagementPage from './pages/WhitelistManagementPage';
import AuditTestPage from './pages/AuditTestPage';
import MaterialLibraryPage from './pages/MaterialLibraryPage';
import StudioTaxDeductionPage from './pages/StudioTaxDeductionPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />
}

function App() {
  // 初始化费用归类映射数据
  useExpenseMappingInit()
  
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="invoices" element={<InvoiceListPage />} />
          <Route path="invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="invoice-collection" element={<InvoiceCollectionPage />} />
          <Route path="invoice-collection/:id" element={<InvoiceCollectionDetailPage />} />
          <Route path="exceptions" element={<ExceptionPage />} />
          <Route path="rules" element={<RuleConfigPage />} />
          <Route path="rules/new" element={<RuleFormPage />} />
          <Route path="rules/edit/:id" element={<RuleFormPage />} />
          <Route path="rule-categories" element={<RuleCategoryPage />} />
          <Route path="rule-categories/new" element={<RuleCategoryFormPage />} />
          <Route path="rule-categories/edit/:id" element={<RuleCategoryFormPage />} />
          <Route path="expense-categories" element={<ExpenseCategoryPage />} />
          <Route path="expense-categories/new" element={<ExpenseCategoryFormPage />} />
          <Route path="expense-categories/edit/:id" element={<ExpenseCategoryFormPage />} />
          <Route path="expense-mapping" element={<ExpenseMappingPage />} />
          <Route path="expense-mapping/new" element={<ExpenseMappingFormPage />} />
          <Route path="expense-mapping/edit/:id" element={<ExpenseMappingFormPage />} />
          <Route path="tax-regulations" element={<TaxRegulationPage />} />
          <Route path="tax-regulations/new" element={<TaxRegulationFormPage />} />
          <Route path="tax-regulations/edit/:id" element={<TaxRegulationFormPage />} />
          <Route path="tax-regulations/detail/:id" element={<TaxRegulationDetailPage />} />
          <Route path="users" element={<Navigate to="/users/accounts" replace />} />
          <Route path="users/accounts" element={<UserAccountPage />} />
          <Route path="users/accounts/new" element={<UserAccountFormPage />} />
          <Route path="users/accounts/edit/:id" element={<UserAccountFormPage />} />
          <Route path="users/roles" element={<UserRolePage />} />
          <Route path="users/roles/new" element={<UserRoleFormPage />} />
          <Route path="users/roles/edit/:id" element={<UserRoleFormPage />} />
          <Route path="records" element={<RecordQueryPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="risk-enterprises" element={<RiskEnterprisePage />} />
          <Route path="risk-enterprises/new" element={<RiskEnterpriseFormPage />} />
          <Route path="risk-enterprises/edit/:id" element={<RiskEnterpriseFormPage />} />
          <Route path="risk-enterprises/detail/:id" element={<RiskEnterpriseDetailPage />} />
          <Route path="invoice-content-risk" element={<InvoiceContentRiskPage />} />
          <Route path="whitelist-management" element={<WhitelistManagementPage />} />
          <Route path="audit-test" element={<AuditTestPage />} />
          <Route path="materials" element={<MaterialLibraryPage />} />
          <Route path="studio-tax-deductions" element={<StudioTaxDeductionPage />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
