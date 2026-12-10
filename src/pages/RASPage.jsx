import React from 'react';
import { rasData } from '../data/ras';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const RASPage = () => {
  const data = useSocietyData('ieee_society_data_ras_v5', ['robotics', 'ras'], rasData);
  return <SocietyPageLayout data={data} />;
};

export default RASPage;
