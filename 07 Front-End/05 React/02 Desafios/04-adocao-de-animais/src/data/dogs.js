import { siteInfo } from './siteContent';
import pet01 from '../assets/images/pet-01.jpg';
import pet02 from '../assets/images/pet-02.jpg';
import pet03 from '../assets/images/pet-03.jpg';

export const dogs = [
  {
    id: 1,
    name: 'Vira-Lata',
    age: '2 anos',
    breed: 'SRD caramelo',
    location: siteInfo.locationShort,
    description: 'Tranquilo e observador, se adapta bem a apartamentos e gosta de caminhadas leves no fim da tarde.',
    temperaments: ['Calmo', 'Castrado', 'Sociável'],
    image: pet01,
  },
  {
    id: 2,
    name: 'Bolt',
    age: '1 ano',
    breed: 'Border Collie',
    location: siteInfo.locationShort,
    description: 'Cheio de energia e inteligência, adora brincadeiras com desafios e aprende rápido novos comandos.',
    temperaments: ['Inteligente', 'Ativo', 'Vacinado'],
    image: pet02,
  },
  {
    id: 3,
    name: 'Frida',
    age: '4 anos',
    breed: 'SRD',
    location: siteInfo.locationShort,
    description: 'Companheira e protetora, gosta de espaço para correr e se dá bem com famílias ativas.',
    temperaments: ['Leal', 'Energética', 'Microchipada'],
    image: pet03,
  },
];
