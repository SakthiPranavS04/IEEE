import React from 'react';
import { pesData } from '../data/pes';
import { useSocietyData } from '../hooks/useSocietyData';
import SocietyPageLayout from '../components/SocietyPageLayout';

const PESPage = () => {
  const data = useSocietyData('ieee_society_data_pes_v5', ['power & energy', 'power and energy', 'pes'], pesData);
  return <SocietyPageLayout data={data} />;
};

export default PESPage;
