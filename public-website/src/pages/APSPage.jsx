import React from 'react';
import { apsData } from '../data/aps';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const APSPage = () => {
  const data = useSocietyData('ieee_society_data_ap-s_v5', ['ap-s', 'aps', 'antenna'], apsData);
  return <SocietyPageLayout data={data} />;
};

export default APSPage;
