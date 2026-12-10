import React from 'react';
import { comsocData } from '../data/comsoc';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const ComSocPage = () => {
  const data = useSocietyData('ieee_society_data_comsoc_v5', ['communications society', 'comsoc'], comsocData);
  return <SocietyPageLayout data={data} />;
};

export default ComSocPage;
// Exporting under both names in case ComSoc is referred in different bindings
export { ComSocPage as ComsocPage };
