// Historical Sanskrit identifiers indexed by Nadyamsa ordinal.
// Use the ordinal to distinguish similar names and spelling variants.
export const nadiNames = {
  'C. G. Rajan': `Vasudha Vaishnavi Brahmi Kalakuta Shankari Sadakari Sama Saumya Sura Maya
Manohara Madhavi Manjusvana Ghora Kumbhini Kutila Prabha Para Payasvini Mala
Jagati Jarjhara Dhruva Musala Mudgara Pasha Champaka Damini Mahi Kalusha
Kamala Kantha Kala Karikara Kshama Durdhura Durbhaga Vishva Vishirna Vikata-Vishvala
Avila Vidruma Sukhada Snigdha Sodara Surasundari Amritaplavini Karala Kamadhuk Karavirini
Gahvara Kundini Raudra/Kantha Visha Vishanashini Nirmada Shitala Nimna Pirida/Prita Priyavasini
Managhna Durbhaga Chitra Chitrini Chiranjivani Virupa Gadadhara Nala Nalini Nirmala
Nadi Sadamritamshukala Chapala Shankura Trailokyamohanakari Mahamari Sushitala Sumati/Subhaga Suprabha Shobha
Shobhana Shivada Shiva Bala Jvala Gada Gaada Nutana Sumanohara Somavalli
Somalata Mangala Mudrika Suta Mokshapavarga Valaya Navanita Nishakari Nivritti Nigada
Sara Sangita Sumata Vishvambhara Kumari Kokila Kunjarakriti Aindira Svaha Svara
Vahni Priti Rakshajala Plava Varuni Madira Maitri Harini Harini Marut
Dhananjaya Dhanakari Dhanada Mrichchaya Ambuja Ishani Tulini Raudri Shiva Shivakari
Kala Kunda Mukunda Bharata Pashita Kandini Smara Kuntala Kokila Papa
Kamini Kalashodbhava Viraprasu Shankara Shataghna Sadavari Brahvi Patalini Pankaja Parameshvari`.split(/\s+/),
  Santhanam: `Vasudha Vaishnavi Brahmi Kalakuta Shankari Sudhakarasama Saumya Sura Maya Manohara
Madhavi Manjusvana Ghora Kumbhini Kutila Prabha Para Payasvini Mala Jagati
Jarjhari Dhruva Musala Mudgala Pasha Chambaka Damini Mahi Kalusha Kamala
Kantha Kala Karikara Kshama Durdhara Durbhaga Vishva Vishirna Vihvala Anila
Bhima Sukhaprada Snigdha Sodara Surasundari Amritaprasini Kala/Karala Kamadrukkaravirini Gahvara Kundini
Kantha Vishakhya/Visha Vishanashini Nirmada Shitala Nimna Preta Priyavardhini Manadha Durbhaga
Chitra Vichitra Chirajivini Bhupa Gadadhara Nala Galava Nirmala Nadi Sudha
Mritamshuga Kali Kalika Kalushankura Trailokyamohanakari Mahamaya Sushitala Sukhada Suprabha Shobha
Shobhana Shivada Shiva Bala Jvala Gada Gaada Sutana/Nutana Sumanohara Somavalli
Somalata Mangala Mudrika Sudha Mela Apavarga Pashyata Navanita Nishachari Nivritti
Nirgatha Sara Samaga Samada Sama Vishvambhara Kumari Kokila Kunjarakriti Indra
Svaha Svadha Vahni Pitha Yakshi Achalaprabha Sarini Madhura Maitri Harini
Harini Maruta Dhananjaya Dhanakari Dhanada Kachchhapa Ambuja Ishani Shulini Raudri
Shivashivakari Kala Kunda Mukunda Paratha/Bharata Kadali Smara Bashita Kodala Kokilamsha
Kamini Kalashodbhava Viraprasu Sangara Shataghna Shatavari Sragvi Patalini Nagapankaja Parameshvari`.split(
    /\s+/,
  ),
};
export function namedPart(order: number, list: string) {
  const r = nadiNames['C. G. Rajan'][order - 1],
    s = nadiNames.Santhanam[order - 1];
  return order + ' · ' + (list === 'Both' ? (r === s ? r : r + ' / ' + s) : list === 'Santhanam' ? s : r);
}
