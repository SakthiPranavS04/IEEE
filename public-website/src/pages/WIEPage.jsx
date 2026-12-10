import React from 'react';
import { wieData } from '../data/wie';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const WIEPage = () => {
  const data = useSocietyData('ieee_society_data_wie_v5', ['women in engineering', 'wie'], wieData);
  return <SocietyPageLayout data={data} />;
};

export default WIEPage;
