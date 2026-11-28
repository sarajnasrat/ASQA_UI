import CompanyStatusList from "./CompanyStatusList";

export default function BlacklistedCompanyList() {
  return (
    <CompanyStatusList
      classificationType="BLACKLISTED"
      title="company.classification.blacklistTitle"
      descriptionKey="company.listDescriptions.blacklisted"
    />
  );
}
