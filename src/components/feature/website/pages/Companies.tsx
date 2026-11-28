// pages/Companies.tsx
import { toApiUrl } from "../../../../config/api";
import { useState, useEffect } from 'react';
import { Search, MapPin, Building2, ChevronLeft, ChevronRight, Ban, Mail, Phone, CheckCircle2 } from 'lucide-react';
import { useAppToast } from '../../../../hooks/useToast';
import CompanyService from '../../../../services/company.service';
import { useTranslation } from 'react-i18next';

// Define the Company type based on your interface
interface Company {
  id: number;
  companyNameEN: string;
  companyNameDR: string;
  companyNamePS: string;
  email: string;
  phoneNumber: string;
  address: string;
  logoUrl?: string;
  bussinessLogoUrl?: string;
  active: boolean;
  mainBranchAddress: string;
  activityPlace: string;
  activityType: string;
  jawazNumber: string;
  jawazExpiryDate: string;
  jawazIssueDate: string;
  tinNumber: string;
  websiteUrl?: string;
  establishYear: string;
  companyOwnerNameEn: string;
  companyType: string;
  aboutCompanyEn: string;
  categories: any[];
  socialLinks: any[];
  createdAt?: string;
  updatedAt?: string;
}

const Companies = ({ blacklisted = false }: { blacklisted?: boolean }) => {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const { showToast } = useAppToast();

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    // Filter companies based on search term
    if (searchTerm.trim() === '') {
      setFilteredCompanies(companies);
    } else {
      const filtered = companies.filter(company =>
        company.companyNameEN.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.mainBranchAddress?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCompanies(filtered);
    }
    setCurrentPage(1);
  }, [searchTerm, companies]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: 0,
        size: 100, // Load more companies for better UX
      };

      const response = blacklisted
        ? await CompanyService.getBlacklistedCompanies(params)
        : await CompanyService.getPaginatedCompaniesByClassification("WHITELISTED", params);
      const companyData = response.data.content || response.data.data || [];
      setCompanies(companyData);
      setFilteredCompanies(companyData);
    } catch (error) {
      showToast('error', t('common.error'), t('company.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCompanies = filteredCompanies.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name?.charAt(0)?.toUpperCase() || 'C';
  };

  const getLocalizedCompanyName = (company: Company) => {
    const name = i18n.language === 'dr' ? company.companyNameDR : i18n.language === 'ps' ? company.companyNamePS : company.companyNameEN;
    return name || company.companyNameEN || company.companyNameDR || company.companyNamePS || t('website.companies.companyFallback');
  };

  // Generate a consistent color based on company name
  const getCompanyColor = (name: string) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-indigo-500 to-indigo-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-red-500 to-red-600',
      'from-orange-500 to-orange-600',
      'from-yellow-500 to-yellow-600',
      'from-green-500 to-green-600',
      'from-teal-500 to-teal-600',
      'from-cyan-500 to-cyan-600',
    ];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = ((hash << 5) - hash) + name.charCodeAt(i);
      hash = hash & hash;
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 pt-24 pb-20">
      {/* Header with curved design */}
      <div className="relative overflow-hidden bg-cover bg-center text-white" style={{ backgroundImage: `linear-gradient(90deg, rgba(7, 25, 60, 0.94), rgba(20, 50, 110, 0.72)), url('${blacklisted ? '/static/blacklisted-companies-hero.png' : '/static/companies-hero.png'}')` }}>
        {/* Animated background elements */}
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        {/* Decorative circles */}
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white opacity-5"></div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-96 w-96 rounded-full bg-white opacity-5"></div>

        <div className="relative z-10 container mx-auto px-4 py-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 mb-6 border border-white/20">
              <Building2 className="h-4 w-4 text-blue-200" />
              <span className="text-sm font-medium">{t(blacklisted ? 'website.blacklistedCompanies.badge' : 'website.companies.badge')}</span>
            </div>

            {/* Main heading with gradient text */}
            <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
              <span className="bg-linear-to-r from-blue-200 via-white to-purple-200 bg-clip-text text-transparent">
                {t(blacklisted ? 'website.blacklistedCompanies.title' : 'website.companies.title')}
              </span>
              <br />
              <span className="bg-linear-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent">
                {t(blacklisted ? 'website.blacklistedCompanies.titleAccent' : 'website.companies.titleAccent')}
              </span>
            </h1>

            {/* Description */}
            <p className="text-xl text-blue-100 mb-10 leading-relaxed max-w-2xl mx-auto">
              {t(blacklisted ? 'website.blacklistedCompanies.description' : 'website.companies.description')}
            </p>

            {/* Search bar with enhanced design */}
            <div className="relative max-w-2xl mx-auto pb-20">
              <div className="absolute inset-0 bg-linear-to-r from-blue-400 to-purple-400 rounded-2xl blur opacity-30"></div>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={t(blacklisted ? 'website.blacklistedCompanies.searchPlaceholder' : 'website.companies.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full rounded-2xl bg-white py-5 text-lg text-gray-700 shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-300 pl-14 pr-40 ${i18n.dir() === 'rtl' ? 'text-right' : 'text-left'}`}
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-white shadow-lg transition-all duration-300 hover:from-blue-700 hover:to-indigo-700">
                  {t('common.search')}
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Companies Grid */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-32">
            <div className="relative">
              <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 border-t-blue-600"></div>
              <Building2 className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-blue-600 animate-pulse" />
            </div>
            <p className="mt-6 text-gray-600 text-lg">{t('website.companies.loading')}</p>
          </div>
        ) : (
          <>
            {/* Results count */}
            <div className="mb-8 flex justify-between items-center">
              <p className="text-gray-600 text-lg">
                {t('website.companies.showing', { 
                  shown: currentCompanies.length, 
                  total: filteredCompanies.length 
                })}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  {t('website.companies.clearSearch')}
                </button>
              )}
            </div>

            {/* Companies Grid */}
            {currentCompanies.length > 0 ? (
              blacklisted ? (
                <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-lg">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-linear-to-r from-blue-600 to-indigo-600 text-white">
                        <tr>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.number')}</th>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.companyName')}</th>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.email')}</th>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.phoneNumber')}</th>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.companyType')}</th>
                          <th className="px-5 py-4 font-semibold">{t('company.labels.address')}</th>
                          <th className="px-5 py-4 font-semibold"><span className="inline-flex items-center gap-2"><Ban className="h-4 w-4 text-red-200" />{t('company.classification.reasonLabel')}</span></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {currentCompanies.map((company, index) => {
                          const displayName = getLocalizedCompanyName(company);
                          return <tr key={company.id} className="transition-colors hover:bg-blue-50/60">
                            <td className="whitespace-nowrap px-5 py-4 text-gray-500">{indexOfFirstItem + index + 1}</td>
                            <td className="min-w-52 px-5 py-4 font-semibold text-gray-900">{displayName}</td>
                            <td className="whitespace-nowrap px-5 py-4 text-gray-600">{company.email || '—'}</td>
                            <td className="whitespace-nowrap px-5 py-4 text-gray-600">{company.phoneNumber || '—'}</td>
                            <td className="whitespace-nowrap px-5 py-4 text-gray-600">{company.companyType ? t(`company.typeOptions.${company.companyType}`, company.companyType.replace(/_/g, ' ')) : '—'}</td>
                            <td className="min-w-56 px-5 py-4 text-gray-600">{company.address || company.mainBranchAddress || '—'}</td>
                            <td className="min-w-64 px-5 py-4 text-indigo-700"><span className="inline-flex items-start gap-2"><Ban className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />{company.classificationReason || '—'}</span></td>
                          </tr>;
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentCompanies.map((company) => {
                  const displayName = getLocalizedCompanyName(company);
                  const colorGradient = getCompanyColor(displayName);

                  return (
                    <article
                      key={company.id}
                      className="group relative flex min-h-[285px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                    >
                      <div className={`h-1.5 bg-linear-to-r ${colorGradient}`} />

                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-5 flex items-start gap-4">
                          <div className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br ${colorGradient} bg-opacity-10 shadow-sm ring-1 ring-slate-100`}>
                              {company.logoUrl ? (
                                <img
                                  src={toApiUrl(company.logoUrl)}
                                  alt={displayName}
                                  className="h-full w-full object-contain bg-white p-2"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    const parent = target.parentElement;
                                    if (parent) {
                                      parent.classList.add('flex', 'items-center', 'justify-center');
                                      parent.innerHTML = `<span class="text-xl font-bold text-white">${getInitials(displayName)}</span>`;
                                    }
                                  }}
                                />
                              ) : (
                                <span className="text-xl font-bold text-white">
                                  {getInitials(displayName)}
                                </span>
                              )}
                            </div>

                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex items-start justify-between gap-2">
                              <h3 className="line-clamp-2 min-h-[3rem] break-words text-base font-bold leading-6 text-slate-900 [overflow-wrap:anywhere] transition-colors group-hover:text-blue-600">
                              {displayName}
                              </h3>
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-label={t('common.verified', 'Verified')} />
                            </div>
                            <span className="mt-2 inline-flex max-w-full rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium leading-4 text-slate-600">
                              <span className="truncate">{company.companyType ? t(`company.typeOptions.${company.companyType}`, company.companyType.replace(/_/g, ' ')) : t('website.companies.companyFallback')}</span>
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3 text-sm text-slate-600">
                          <div className="flex items-start gap-3">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                            <p className="line-clamp-2 leading-5">
                              {company.mainBranchAddress || company.address || t('website.companies.addressNotSpecified')}
                            </p>
                          </div>
                          {company.phoneNumber && <div className="flex items-center gap-3"><Phone className="h-4 w-4 shrink-0 text-blue-500" /><span className="truncate">{company.phoneNumber}</span></div>}
                          {company.email && <div className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-blue-500" /><span className="truncate">{company.email}</span></div>}
                        </div>

                      </div>
                    </article>
                  );
                })}
              </div>)
            ) : (
              // No results found
              <div className="text-center py-20">
                <div className="inline-block p-8 bg-white rounded-full shadow-xl mb-6">
                  <Building2 className="h-16 w-16 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700 mb-2">{t('website.companies.emptyTitle')}</h3>
                <p className="text-gray-500 text-lg">{t('website.companies.emptyDescription')}</p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-16 space-x-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-3 rounded-xl bg-white shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>

                <div className="flex space-x-2">
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    // Show limited page numbers with ellipsis
                    if (
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      (pageNumber >= currentPage - 2 && pageNumber <= currentPage + 2)
                    ) {
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => paginate(pageNumber)}
                          className={`w-12 h-12 rounded-xl font-semibold transition-all duration-300 ${currentPage === pageNumber
                              ? 'bg-linear-to-r from-blue-600 to-blue-700 text-white shadow-lg scale-110'
                              : 'bg-white text-gray-600 shadow-md hover:shadow-lg hover:scale-105'
                            }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (
                      pageNumber === currentPage - 3 ||
                      pageNumber === currentPage + 3
                    ) {
                      return (
                        <span key={pageNumber} className="w-12 h-12 flex items-center justify-center text-gray-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-3 rounded-xl bg-white shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105"
                >
                  <ChevronRight className="h-5 w-5 text-gray-600" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Companies;
