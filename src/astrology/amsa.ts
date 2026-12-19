import { signOf } from './analysis';
import type { weights } from './measures';
import { lords, planets } from './sky';
const names = {
  D2: 'Deva Pitri',
  D3: 'Narada Agastya Durvasa',
  D4: 'Sanaka Sananda Kumara Sanatana',
  D7: 'Salt Milk Curd Ghee Sugarcane Wine Water',
  D9: 'Deva Manushya Rakshasa',
  D10: 'Indra Agni Yama Nirriti Varuna Vayu Kubera Ishana Brahma Ananta',
  D12: 'Ganesha Ashvins Yama Sarpa',
  D16: 'Brahma Vishnu Shiva Surya',
  D20: 'Kali Gauri Jaya Lakshmi Vijaya Vimala Sati Tara Jwalamukhi Shveta Lalita Bagalamukhi Pratyangira Shachi Raudri Bhavani Varada Jaya Tripura Sumukhi',
  D24: 'Skanda Parashudhara Agni Vishvakarma Bhaga Mitra Maya Antaka Vrishadhvaja Govinda Madana Bhima',
  D27: 'Ashvins Yama Agni Brahma Chandra Rudra Aditi Brihaspati Sarpa Pitri Bhaga Aryaman Surya Tvashta Vayu Indragni Mitra Indra Nirriti Apas Vishvedevas Aja Govinda Vasus Varuna Ajapada Ahirbudhnya Pushan',
  D30: 'Agni Vayu Indra Kubera Varuna',
  D40: 'Vishnu Chandra Marichi Tvashta Dhata Shiva Surya Yama Yaksha Gandharva Kala Varuna',
  D45: 'Brahma Shiva Vishnu',
  D60: 'Ghora Rakshasa Deva Kubera Yaksha Kinnara Bhrashta Kulaghna Garala Vahni Maya Purishaka Apampati Marutvan Kala Sarpa Amrita Indu Mridu Komala Heramba Brahma Vishnu Maheshvara Deva Ardra Kalinasha Kshitisha Kamalakara Gulika Mrityu Kala Davagni Ghora Yama Kantaka Sudha Amrita Purnanishakara Vishadagdha Kulanta Vamshakshaya Utpata Kala Saumya Komala Shitala Karaladamshtra Chandrasya Pravina Kalapavaka Dandabhrit Nirmala Saumya Krura Atishitala Amrita Payodhi Bhramana Chandrarekha',
};
const even20 =
  'Daya Medha Chinnashirsha Pishachini Dhumavati Matangi Bala Bhadra Aruna Anala Pingala Chuchuka Ghora Varahi Vaishnavi Sita Bhuvaneshi Bhairavi Mangala Aparajita';
export function amsa(angle: number, id: keyof typeof weights) {
  const sign = signOf(angle),
    even = sign % 2 === 1;
  if (id === 'D1') return planets[lords[sign]];
  const list = (even && id === 'D20' ? even20 : names[id]).split(' ');
  const within = angle % 30;
  const part =
    id === 'D30'
      ? (even ? [5, 12, 20, 25] : [5, 10, 18, 25]).filter((x) => within >= x).length
      : Math.floor((within * Number(id.slice(1))) / 30);
  if (even && ['D2', 'D7', 'D10', 'D16', 'D24', 'D30', 'D60'].includes(id)) list.reverse();
  const offset = ['D3', 'D9', 'D45'].includes(id) ? sign % 3 : 0;
  return list[(part + offset) % list.length];
}
