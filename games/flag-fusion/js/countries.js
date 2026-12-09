// Flag Fusion: the 195 sovereign states (193 UN members plus the two observer states).
// For every flag:
//   code    ISO 3166-1 alpha-2 (matches the flag-icons artwork used for emblems and reveals)
//   L       structure layers (see structure.js); slot numbers index the palette
//   P       palette: [colourName, hex]. The first entries fill the structure's slots, in order;
//           any extra entries are colours of simple symbols (stars, crescents, suns, text).
//   E       emblem group, or null when the flag has no emblem. Countries sharing a group have
//           near-identical emblems and are all accepted as correct for each other.
//   o.a     emblem anchor on this structure: [x, y, maxHeight] (fractions)
//   o.bb    box [x0,y0,x1,y1] (fractions of the 4:3 artwork) that limits emblem extraction
//   o.sg    structure-group override, for structures that are near-identical but drawn differently
(function (root) {
  const S = root.FFStructure || require('./structure.js');
  const { hb, vb, stripes, field, tri, rect, poly, disc, band, nordic, centreCross, ujack } = S;
  const W = '#ffffff', K = '#000000';
  const list = [];
  function C(code, name, L, P, E, o) {
    list.push(Object.assign({ code, name, L, P, E: E || null }, o || {}));
  }
  const panArabTri = (s) => tri(1 / 3, s);

  // ===================== AFRICA =====================
  C('dz', 'Algeria', vb([1, 1], [0, 1]), [['green', '#006233'], ['white', W], ['red', '#d21034']], 'crescent-star');
  C('ao', 'Angola', hb([1, 1], [0, 1]), [['red', '#cc092f'], ['black', K], ['yellow', '#ffcb00']], 'angola');
  C('bj', 'Benin', [...hb([1, 1], [1, 2], [0.4, 0, 0.6, 1]), ...rect(0, 0, 0.4, 1, 0)], [['green', '#008751'], ['yellow', '#fcd116'], ['red', '#e8112d']]);
  C('bw', 'Botswana', hb([9, 1, 4, 1, 9], [0, 1, 2, 1, 0]), [['lightblue', '#75aadb'], ['white', W], ['black', K]]);
  C('bf', 'Burkina Faso', hb([1, 1], [0, 1]), [['red', '#ef2b2d'], ['green', '#009e49'], ['yellow', '#fcd116']], 'star1');
  C('bi', 'Burundi', [...field(0), ...poly([[0, 0], [0.5, 0.5], [0, 1]], 1), ...poly([[1, 0], [0.5, 0.5], [1, 1]], 1),
    ...band(0, 0, 1, 1, 0.15, 2), ...band(0, 1, 1, 0, 0.15, 2), ...disc(0.5, 0.5, 0.3, 2)],
    [['red', '#ce1126'], ['green', '#1eb53a'], ['white', W]], 'burundi', { a: [0.5, 0.5, 0.45] });
  C('cv', 'Cabo Verde', hb([6, 1, 1, 1, 3], [0, 1, 2, 1, 0]), [['blue', '#003893'], ['white', W], ['red', '#cf2027'], ['yellow', '#f7d116']], 'capeverde', { a: [0.38, 0.62, 0.55] });
  C('cm', 'Cameroon', vb([1, 1, 1], [0, 1, 2]), [['green', '#007a5e'], ['red', '#ce1126'], ['yellow', '#fcd116']], 'star1');
  C('cf', 'Central African Republic', [...hb([1, 1, 1, 1], [0, 1, 2, 3]), ...rect(0.4375, 0, 0.125, 1, 4)],
    [['blue', '#003082'], ['white', W], ['green', '#289728'], ['yellow', '#ffce00'], ['red', '#d21034']], 'star1', { a: [0.2, 0.125, 0.22], bb: [0, 0, 0.4, 0.25] });
  C('td', 'Chad', vb([1, 1, 1], [0, 1, 2]), [['blue', '#002664'], ['yellow', '#fecb00'], ['red', '#c60c30']]);
  C('km', 'Comoros', [...hb([1, 1, 1, 1], [0, 1, 2, 3]), ...tri(0.4, 4)],
    [['yellow', '#ffc61e'], ['white', W], ['red', '#ce1126'], ['blue', '#3a75c4'], ['green', '#3d8e33']], 'comoros', { a: [0.15, 0.5, 0.45] });
  C('cd', 'DR Congo', [...field(0), ...band(0, 1, 1, 0, 0.36, 1), ...band(0, 1, 1, 0, 0.26, 2)],
    [['lightblue', '#007fff'], ['yellow', '#f7d618'], ['red', '#ce1021']], 'star1', { a: [0.17, 0.22, 0.3], bb: [0, 0, 0.4, 0.45] });
  C('cg', 'Republic of the Congo', [...field(0), ...poly([[1, 0], [1, 1], [0, 1]], 2), ...band(0, 1, 1, 0, 0.36, 1)],
    [['green', '#009543'], ['yellow', '#fbde4a'], ['red', '#dc241f']]);
  C('ci', "Côte d'Ivoire", vb([1, 1, 1], [0, 1, 2]), [['orange', '#f77f00'], ['white', W], ['green', '#009e60']]);
  C('dj', 'Djibouti', [...hb([1, 1], [0, 1]), ...tri(0.45, 2)], [['lightblue', '#6ab2e7'], ['green', '#12ad2b'], ['white', W], ['red', '#d7141a']], 'star1', { a: [0.15, 0.5, 0.26] });
  C('eg', 'Egypt', hb([1, 1, 1], [0, 1, 2]), [['red', '#ce1126'], ['white', W], ['black', K]], 'egypt');
  C('gq', 'Equatorial Guinea', [...hb([1, 1, 1], [0, 1, 2]), ...tri(0.2, 3)], [['green', '#3e9a00'], ['white', W], ['red', '#e32118'], ['blue', '#0073ce']], 'eqguinea', { a: [0.55, 0.5, 0.36] });
  C('er', 'Eritrea', [...field(0), ...poly([[0, 1], [1, 0.5], [1, 1]], 1), ...poly([[0, 0], [1, 0.5], [0, 1]], 2)],
    [['green', '#12ad2b'], ['blue', '#4189dd'], ['red', '#ea0437'], ['yellow', '#ffc726']], 'eritrea', { a: [0.22, 0.5, 0.5] });
  C('sz', 'Eswatini', hb([3, 1, 8, 1, 3], [0, 1, 2, 1, 0]), [['blue', '#3e5eb9'], ['yellow', '#ffd900'], ['red', '#b10c0c']], 'eswatini', { a: [0.5, 0.5, 0.42] });
  C('et', 'Ethiopia', hb([1, 1, 1], [0, 1, 2]), [['green', '#078930'], ['yellow', '#fcdd09'], ['red', '#da121a'], ['blue', '#0f47af']], 'ethiopia');
  C('ga', 'Gabon', hb([1, 1, 1], [0, 1, 2]), [['green', '#009e60'], ['yellow', '#fcd116'], ['blue', '#3a75c4']]);
  C('gm', 'Gambia', hb([6, 1, 4, 1, 6], [0, 1, 2, 1, 3]), [['red', '#ce1126'], ['white', W], ['blue', '#0c1c8c'], ['green', '#3a7728']]);
  C('gh', 'Ghana', hb([1, 1, 1], [0, 1, 2]), [['red', '#ce1126'], ['yellow', '#fcd116'], ['green', '#006b3f'], ['black', K]], 'star1');
  C('gn', 'Guinea', vb([1, 1, 1], [0, 1, 2]), [['red', '#ce1126'], ['yellow', '#fcd116'], ['green', '#009460']]);
  C('gw', 'Guinea-Bissau', [...hb([1, 1], [1, 2]), ...rect(0, 0, 1 / 3, 1, 0)], [['red', '#ce1126'], ['yellow', '#fcd116'], ['green', '#009e49'], ['black', K]], 'star1', { a: [1 / 6, 0.5, 0.3] });
  C('ke', 'Kenya', hb([6, 1, 6, 1, 6], [0, 1, 2, 1, 3]), [['black', K], ['white', W], ['red', '#bb0000'], ['green', '#006600']], 'kenya', { a: [0.5, 0.5, 0.75] });
  C('ls', 'Lesotho', hb([3, 4, 3], [0, 1, 2]), [['blue', '#00209f'], ['white', W], ['green', '#009543'], ['black', K]], 'lesotho');
  C('lr', 'Liberia', [...stripes(11, [0, 1]), ...rect(0, 0, 0.3, 5 / 11, 2)], [['red', '#bf0a30'], ['white', W], ['blue', '#002868']], 'star1', { a: [0.15, 0.227, 0.3], bb: [0, 0, 0.36, 0.46] });
  C('ly', 'Libya', hb([1, 2, 1], [0, 1, 2]), [['red', '#e70013'], ['black', K], ['green', '#239e46'], ['white', W]], 'crescent-star');
  C('mg', 'Madagascar', [...hb([1, 1], [1, 2]), ...rect(0, 0, 1 / 3, 1, 0)], [['white', W], ['red', '#fc3d32'], ['green', '#007e3a']]);
  C('mw', 'Malawi', hb([1, 1, 1], [0, 1, 2]), [['black', K], ['red', '#ce1126'], ['green', '#339e35']], 'malawi', { a: [0.5, 0.25, 0.4], bb: [0, 0, 1, 0.34] });
  C('ml', 'Mali', vb([1, 1, 1], [0, 1, 2]), [['green', '#14b53a'], ['yellow', '#fcd116'], ['red', '#ce1126']]);
  C('mr', 'Mauritania', hb([3, 14, 3], [0, 1, 0]), [['red', '#d01c1f'], ['green', '#00a95c'], ['yellow', '#ffd700']], 'crescent-star');
  C('mu', 'Mauritius', hb([1, 1, 1, 1], [0, 1, 2, 3]), [['red', '#eb2336'], ['blue', '#141a6f'], ['yellow', '#ffd500'], ['green', '#00a551']]);
  C('ma', 'Morocco', field(0), [['red', '#c1272d'], ['green', '#006233']], 'morocco');
  C('mz', 'Mozambique', [...hb([5, 1, 5, 1, 5], [0, 1, 2, 1, 3]), ...tri(0.45, 4)],
    [['green', '#007168'], ['white', W], ['black', K], ['yellow', '#fce100'], ['red', '#d21034']], 'mozambique', { a: [0.15, 0.5, 0.4] });
  C('na', 'Namibia', [...field(0), ...poly([[1, 0], [1, 1], [0, 1]], 3), ...band(0, 1, 1, 0, 0.42, 1), ...band(0, 1, 1, 0, 0.3, 2)],
    [['blue', '#003580'], ['white', W], ['red', '#d21034'], ['green', '#009543'], ['yellow', '#ffce00']], 'namibia', { a: [0.18, 0.25, 0.36], bb: [0, 0, 0.42, 0.5] });
  C('ne', 'Niger', [...hb([1, 1, 1], [0, 1, 2]), ...disc(0.5, 0.5, 0.13, 0)], [['orange', '#e05206'], ['white', W], ['green', '#0db02b']]);
  C('ng', 'Nigeria', vb([1, 1, 1], [0, 1, 0]), [['green', '#008751'], ['white', W]]);
  C('rw', 'Rwanda', hb([2, 1, 1], [0, 1, 2]), [['lightblue', '#00a1de'], ['yellow', '#fad201'], ['green', '#20603d']], 'rwanda', { a: [0.83, 0.25, 0.36], bb: [0.6, 0, 1, 0.5] });
  C('st', 'São Tomé and Príncipe', [...hb([2, 3, 2], [0, 1, 0]), ...tri(0.3, 2)], [['green', '#12ad2b'], ['yellow', '#ffce00'], ['red', '#d21034'], ['black', K]], 'star2', { a: [0.62, 0.5, 0.3] });
  C('sn', 'Senegal', vb([1, 1, 1], [0, 1, 2]), [['green', '#00853f'], ['yellow', '#fdef42'], ['red', '#e31b23']], 'star1');
  C('sc', 'Seychelles', [...field(4), ...poly([[0, 1], [0, 0], [1 / 3, 0]], 0), ...poly([[0, 1], [1 / 3, 0], [2 / 3, 0]], 1),
    ...poly([[0, 1], [2 / 3, 0], [1, 0], [1, 1 / 3]], 2), ...poly([[0, 1], [1, 1 / 3], [1, 2 / 3]], 3)],
    [['blue', '#003f87'], ['yellow', '#fcd856'], ['red', '#d62828'], ['white', W], ['green', '#007a3d']], null, { a: [0.4, 0.4, 0.45] });
  C('sl', 'Sierra Leone', hb([1, 1, 1], [0, 1, 2]), [['green', '#1eb53a'], ['white', W], ['blue', '#0072c6']]);
  C('so', 'Somalia', field(0), [['lightblue', '#4189dd'], ['white', W]], 'star1');
  C('za', 'South Africa', [...rect(0, 0, 1, 0.5, 0), ...rect(0, 0.5, 1, 0.5, 1),
    ...poly([[0, 0], [0.167, 0], [0.5, 1 / 3], [1, 1 / 3], [1, 2 / 3], [0.5, 2 / 3], [0.167, 1], [0, 1]], 2),
    ...poly([[0, 0], [0.1, 0], [0.433, 0.4], [1, 0.4], [1, 0.6], [0.433, 0.6], [0.1, 1], [0, 1]], 3),
    ...poly([[0, 0.15], [0.333, 0.5], [0, 0.85]], 4), ...poly([[0, 0.22], [0.27, 0.5], [0, 0.78]], 5)],
    [['red', '#e03c31'], ['blue', '#001489'], ['white', W], ['green', '#007749'], ['yellow', '#ffb81c'], ['black', K]], null, { a: [0.7, 0.5, 0.18] });
  C('ss', 'South Sudan', [...hb([6, 1, 6, 1, 6], [0, 1, 2, 1, 3]), ...tri(0.42, 4)],
    [['black', K], ['white', W], ['red', '#da121a'], ['green', '#078930'], ['blue', '#0f47af'], ['yellow', '#fcdd09']], 'star1', { a: [0.14, 0.5, 0.26] });
  C('sd', 'Sudan', [...hb([1, 1, 1], [0, 1, 2]), ...panArabTri(3)], [['red', '#d21034'], ['white', W], ['black', K], ['green', '#007229']], null, { a: [0.13, 0.5, 0.3], sg: 'pan-arab-triangle' });
  C('tz', 'Tanzania', [...field(0), ...poly([[1, 0], [1, 1], [0, 1]], 3), ...band(0, 1, 1, 0, 0.36, 1), ...band(0, 1, 1, 0, 0.26, 2)],
    [['green', '#1eb53a'], ['yellow', '#fcd116'], ['black', K], ['blue', '#00a3dd']], null, { a: [0.2, 0.25, 0.3] });
  C('tg', 'Togo', [...stripes(5, [0, 1]), ...rect(0, 0, 0.4, 0.6, 2)], [['green', '#006a4e'], ['yellow', '#ffce00'], ['red', '#d21034'], ['white', W]], 'star1', { a: [0.2, 0.3, 0.32], bb: [0, 0, 0.42, 0.62] });
  C('tn', 'Tunisia', [...field(0), ...disc(0.5, 0.5, 0.25, 1)], [['red', '#e70013'], ['white', W]], 'crescent-star', { a: [0.5, 0.5, 0.38] });
  C('ug', 'Uganda', hb([1, 1, 1, 1, 1, 1], [0, 1, 2, 0, 1, 2]),
    [['black', K], ['yellow', '#fcdc04'], ['red', '#d90000']], 'uganda', { a: [0.5, 0.5, 0.36] });
  C('zm', 'Zambia', [...field(0), ...vb([1, 1, 1], [1, 2, 3], [0.72, 0.36, 0.28, 0.64])],
    [['green', '#198a00'], ['red', '#de2010'], ['black', K], ['orange', '#ef7d00']], 'zambia', { a: [0.86, 0.18, 0.26], bb: [0.68, 0, 1, 0.37] });
  C('zw', 'Zimbabwe', [...hb([1, 1, 1, 1, 1, 1, 1], [0, 1, 2, 3, 2, 1, 0]), ...tri(0.45, 3), ...tri(0.42, 4)],
    [['green', '#006400'], ['yellow', '#ffd200'], ['red', '#d40000'], ['black', K], ['white', W]], 'zimbabwe', { a: [0.15, 0.5, 0.36] });

  // ===================== ASIA =====================
  C('af', 'Afghanistan', vb([1, 1, 1], [0, 1, 2]), [['black', K], ['red', '#bf0000'], ['green', '#009900']], 'afghanistan');
  C('am', 'Armenia', hb([1, 1, 1], [0, 1, 2]), [['red', '#d90012'], ['blue', '#0033a0'], ['orange', '#f2a800']]);
  C('az', 'Azerbaijan', hb([1, 1, 1], [0, 1, 2]), [['lightblue', '#00b5e2'], ['red', '#ef3340'], ['green', '#509e2f'], ['white', W]], 'crescent-star');
  C('bh', 'Bahrain', [...field(1), ...poly([[0, 0], [0.25, 0], [0.37, 0.1], [0.25, 0.2], [0.37, 0.3], [0.25, 0.4], [0.37, 0.5], [0.25, 0.6], [0.37, 0.7], [0.25, 0.8], [0.37, 0.9], [0.25, 1], [0, 1]], 0)],
    [['white', W], ['red', '#ce1126']], null, { sg: 'serrated', a: [0.68, 0.5, 0.5] });
  C('bd', 'Bangladesh', [...field(0), ...disc(0.45, 0.5, 0.3, 1)], [['green', '#006a4e'], ['red', '#f42a41']], null, { sg: 'disc-offset' });
  C('bt', 'Bhutan', [...field(1), ...poly([[0, 0], [1, 0], [0, 1]], 0)], [['yellow', '#ffd520'], ['orange', '#ff4e12'], ['white', W]], 'bhutan', { a: [0.5, 0.5, 0.75] });
  C('bn', 'Brunei', [...field(0), ...band(0, 0.08, 1, 0.75, 0.24, 1), ...band(0, 0.22, 1, 0.9, 0.12, 2)],
    [['yellow', '#f7e017'], ['white', W], ['black', K], ['red', '#cf1126']], 'brunei', { a: [0.5, 0.5, 0.62] });
  C('kh', 'Cambodia', hb([1, 2, 1], [0, 1, 0]), [['blue', '#032ea1'], ['red', '#e00025'], ['white', W]], 'cambodia', { a: [0.5, 0.5, 0.42] });
  C('cn', 'China', field(0), [['red', '#ee1c25'], ['yellow', '#ffff00']], 'china', { a: [0.25, 0.3, 0.45] });
  C('cy', 'Cyprus', field(0), [['white', W], ['orange', '#d57800'], ['green', '#4e5b31']], 'cyprus');
  C('ge', 'Georgia', [...field(0), ...centreCross(0.133, 0.2, 1),
    ...[[0.215, 0.2], [0.785, 0.2], [0.215, 0.8], [0.785, 0.8]].flatMap(([x, y]) => [['r', x - 0.012, y - 0.1, 0.024, 0.2, 1], ['r', x - 0.067, y - 0.018, 0.134, 0.036, 1]])],
    [['white', W], ['red', '#ff0000']]);
  C('in', 'India', hb([1, 1, 1], [0, 1, 2]), [['orange', '#ff9933'], ['white', W], ['green', '#138808'], ['blue', '#000080']], 'india');
  C('id', 'Indonesia', hb([1, 1], [0, 1]), [['red', '#ce1126'], ['white', W]]);
  C('ir', 'Iran', hb([1, 1, 1], [0, 1, 2]), [['green', '#239f40'], ['white', W], ['red', '#da0000']], 'iran', { bb: [0.36, 0.36, 0.64, 0.64] });
  C('iq', 'Iraq', hb([1, 1, 1], [0, 1, 2]), [['red', '#ce1126'], ['white', W], ['black', K], ['green', '#007a3d']], 'iraq');
  C('il', 'Israel', hb([15, 25, 80, 25, 15], [0, 1, 0, 1, 0]), [['white', W], ['blue', '#0038b8']], 'israel');
  C('jp', 'Japan', [...field(0), ...disc(0.5, 0.5, 0.3, 1)], [['white', W], ['red', '#bc002d']]);
  C('jo', 'Jordan', [...hb([1, 1, 1], [0, 1, 2]), ...tri(0.5, 3)], [['black', K], ['white', W], ['green', '#007a3d'], ['red', '#ce1126']], 'star1', { a: [0.13, 0.5, 0.18], sg: 'pan-arab-triangle', bb: [0, 0.3, 0.3, 0.7] });
  C('kz', 'Kazakhstan', field(0), [['lightblue', '#00afca'], ['yellow', '#fec50c']], 'kazakhstan');
  C('kw', 'Kuwait', [...hb([1, 1, 1], [0, 1, 2]), ...poly([[0, 0], [0.25, 1 / 3], [0.25, 2 / 3], [0, 1]], 3)], [['green', '#007a3d'], ['white', W], ['red', '#ce1126'], ['black', K]], null, { a: [0.6, 0.5, 0.3] });
  C('kg', 'Kyrgyzstan', field(0), [['red', '#e8112d'], ['yellow', '#ffef00']], 'kyrgyzstan');
  C('la', 'Laos', [...hb([1, 2, 1], [0, 1, 0]), ...disc(0.5, 0.5, 0.2, 2)], [['red', '#ce1126'], ['blue', '#002868'], ['white', W]]);
  C('lb', 'Lebanon', hb([1, 2, 1], [0, 1, 0]), [['red', '#ed1c24'], ['white', W], ['green', '#00a651']], 'lebanon');
  C('my', 'Malaysia', [...stripes(14, [0, 1]), ...rect(0, 0, 0.5, 8 / 14, 2)], [['red', '#cc0001'], ['white', W], ['blue', '#010066'], ['yellow', '#ffcc00']], 'crescent-star', { a: [0.25, 0.2857, 0.45], bb: [0, 0, 0.52, 0.58] });
  C('mv', 'Maldives', [...field(0), ...rect(1 / 6, 0.25, 2 / 3, 0.5, 1)], [['red', '#d21034'], ['green', '#007e3a'], ['white', W]], 'crescent', { a: [0.5, 0.5, 0.4] });
  C('mn', 'Mongolia', vb([1, 1, 1], [0, 1, 0]), [['red', '#c4272f'], ['blue', '#015197'], ['yellow', '#f9cf02']], 'mongolia', { a: [1 / 6, 0.5, 0.65] });
  C('mm', 'Myanmar', hb([1, 1, 1], [0, 1, 2]), [['yellow', '#fecb00'], ['green', '#34b233'], ['red', '#ea2839'], ['white', W]], 'star1', { a: [0.5, 0.53, 0.7] });
  C('np', 'Nepal', [['p', [[0.2, 0], [0.75, 0.5], [0.42, 0.5], [0.75, 1], [0.2, 1]], 1], ['p', [[0.225, 0.07], [0.66, 0.47], [0.36, 0.47], [0.67, 0.965], [0.225, 0.965]], 0]],
    [['red', '#dc143c'], ['blue', '#003893'], ['white', W]], 'nepal', { a: [0.36, 0.68, 0.4] });
  C('kp', 'North Korea', [...hb([6, 1, 17, 1, 6], [0, 1, 2, 1, 0]), ...disc(0.33, 0.5, 0.22, 1)], [['blue', '#024fa2'], ['white', W], ['red', '#ed1c27']], 'star1', { a: [0.33, 0.5, 0.38] });
  C('om', 'Oman', [...hb([1, 1, 1], [0, 1, 2]), ...rect(0, 0, 0.25, 1, 1)], [['white', W], ['red', '#db161b'], ['green', '#008000']], 'oman', { a: [0.125, 0.17, 0.27], bb: [0, 0, 0.3, 0.38] });
  C('pk', 'Pakistan', [...field(1), ...rect(0, 0, 0.25, 1, 0)], [['white', W], ['green', '#01411c']], 'crescent-star', { a: [0.625, 0.5, 0.6] });
  C('ps', 'Palestine', [...hb([1, 1, 1], [0, 1, 2]), ...panArabTri(3)], [['black', K], ['white', W], ['green', '#009736'], ['red', '#ee2a35']], null, { a: [0.13, 0.5, 0.3], sg: 'pan-arab-triangle' });
  C('ph', 'Philippines', [...hb([1, 1], [0, 1]), ...tri(0.5, 2)], [['blue', '#0038a8'], ['red', '#ce1126'], ['white', W], ['yellow', '#fcd116']], 'philippines', { a: [0.15, 0.5, 0.6] });
  C('qa', 'Qatar', [...field(1), ...poly([[0, 0], [0.3, 0], ...Array.from({ length: 9 }, (_, i) => [[0.39, (i + 0.5) / 9], [0.3, (i + 1) / 9]]).flat(), [0, 1]], 0)],
    [['white', W], ['maroon', '#8a1538']], null, { sg: 'serrated', a: [0.68, 0.5, 0.5] });
  C('sa', 'Saudi Arabia', field(0), [['green', '#006c35'], ['white', W]], 'saudi', { a: [0.5, 0.5, 0.6] });
  C('sg', 'Singapore', hb([1, 1], [0, 1]), [['red', '#ef3340'], ['white', W]], 'singapore', { a: [0.22, 0.25, 0.4], bb: [0, 0, 0.5, 0.5] });
  C('kr', 'South Korea', field(0), [['white', W], ['red', '#cd2e3a'], ['blue', '#0047a0'], ['black', K]], 'korea', { a: [0.5, 0.5, 0.75] });
  C('lk', 'Sri Lanka', [...field(0), ...rect(0.04, 0.06, 0.12, 0.88, 1), ...rect(0.16, 0.06, 0.12, 0.88, 2), ...rect(0.32, 0.06, 0.64, 0.88, 3)],
    [['yellow', '#ffbe29'], ['green', '#00534e'], ['orange', '#eb7400'], ['maroon', '#8d153a']], 'srilanka', { a: [0.64, 0.5, 0.75], bb: [0.3, 0.04, 0.98, 0.96] });
  C('sy', 'Syria', hb([1, 1, 1], [0, 1, 2]), [['green', '#007a3d'], ['white', W], ['black', K], ['red', '#ce1126']], 'star3');
  C('tj', 'Tajikistan', hb([2, 3, 2], [0, 1, 2]), [['red', '#cc0000'], ['white', W], ['green', '#006600'], ['yellow', '#f8c300']], 'tajikistan');
  C('th', 'Thailand', hb([1, 1, 2, 1, 1], [0, 1, 2, 1, 0]), [['red', '#a51931'], ['white', W], ['blue', '#2d2a4a']]);
  C('tl', 'Timor-Leste', [...field(0), ...tri(0.5, 1), ...tri(1 / 3, 2)], [['red', '#dc241f'], ['yellow', '#ffc726'], ['black', K], ['white', W]], 'star1', { a: [0.11, 0.5, 0.24] });
  C('tr', 'Türkiye', field(0), [['red', '#e30a17'], ['white', W]], 'crescent-star', { a: [0.42, 0.5, 0.6], alt: ['Turkey'] });
  C('tm', 'Turkmenistan', [...field(0), ...rect(0.11, 0, 0.17, 1, 1)], [['green', '#00843d'], ['red', '#d22630'], ['white', W]], 'turkmenistan', { a: [0.5, 0.35, 0.4] });
  C('ae', 'United Arab Emirates', [...hb([1, 1, 1], [0, 1, 2]), ...rect(0, 0, 0.25, 1, 3)], [['green', '#00732f'], ['white', W], ['black', K], ['red', '#ff0000']], null, { a: [0.62, 0.5, 0.3] });
  C('uz', 'Uzbekistan', hb([10, 0.6, 8.8, 0.6, 10], [0, 1, 2, 1, 3]), [['lightblue', '#0099b5'], ['red', '#ce1126'], ['white', W], ['green', '#1eb53a']], 'uzbekistan', { a: [0.22, 0.17, 0.28], bb: [0, 0, 0.5, 0.33] });
  C('vn', 'Vietnam', field(0), [['red', '#da251d'], ['yellow', '#ffff00']], 'star1', { a: [0.5, 0.5, 0.6] });
  C('ye', 'Yemen', hb([1, 1, 1], [0, 1, 2]), [['red', '#ce1126'], ['white', W], ['black', K]]);

  // ===================== EUROPE =====================
  C('al', 'Albania', field(0), [['red', '#e41e20'], ['black', K]], 'dh-eagle', { a: [0.5, 0.5, 0.8] });
  C('ad', 'Andorra', vb([1, 1, 1], [0, 1, 2]), [['blue', '#10069f'], ['yellow', '#fedf00'], ['red', '#d50032']], 'andorra');
  C('at', 'Austria', hb([1, 1, 1], [0, 1, 0]), [['red', '#ed2939'], ['white', W]]);
  C('by', 'Belarus', [...hb([2, 1], [0, 1]), ...rect(0, 0, 0.13, 1, 2)], [['red', '#ce1720'], ['green', '#007c30'], ['white', W]], 'belarus', { a: [0.065, 0.5, 0.95] });
  C('be', 'Belgium', vb([1, 1, 1], [0, 1, 2]), [['black', K], ['yellow', '#fdda24'], ['red', '#ef3340']]);
  C('ba', 'Bosnia and Herzegovina', [...field(0), ...poly([[0.27, 0], [0.73, 0], [0.73, 1]], 1)], [['blue', '#002395'], ['yellow', '#fecb00'], ['white', W]], 'bosnia', { a: [0.45, 0.5, 0.85] });
  C('bg', 'Bulgaria', hb([1, 1, 1], [0, 1, 2]), [['white', W], ['green', '#00966e'], ['red', '#d62612']]);
  C('hr', 'Croatia', hb([1, 1, 1], [0, 1, 2]), [['red', '#ff0000'], ['white', W], ['blue', '#171796']], 'croatia', { a: [0.5, 0.45, 0.5] });
  C('cz', 'Czechia', [...hb([1, 1], [0, 1]), ...tri(0.5, 2)], [['white', W], ['red', '#d7141a'], ['blue', '#11457e']], null, { a: [0.17, 0.5, 0.35] });
  C('dk', 'Denmark', [...field(0), ...nordic(0.324, 0.432, 0.428, 0.572, 1)], [['red', '#c8102e'], ['white', W]], null, { sg: 'nordic', a: [0.17, 0.21, 0.3] });
  C('ee', 'Estonia', hb([1, 1, 1], [0, 1, 2]), [['blue', '#0072ce'], ['black', K], ['white', W]]);
  C('fi', 'Finland', [...field(0), ...nordic(0.278, 0.444, 0.364, 0.636, 1)], [['white', W], ['blue', '#002f6c']], null, { sg: 'nordic', a: [0.14, 0.18, 0.28] });
  C('fr', 'France', vb([1, 1, 1], [0, 1, 2]), [['blue', '#002654'], ['white', W], ['red', '#ce1126']]);
  C('de', 'Germany', hb([1, 1, 1], [0, 1, 2]), [['black', K], ['red', '#dd0000'], ['yellow', '#ffce00']]);
  C('gr', 'Greece', [...stripes(9, [0, 1]), ...rect(0, 0, 0.3704, 5 / 9, 0), ...rect(0, 2 / 9, 0.3704, 1 / 9, 1), ...rect(0.3704 / 2 - 1 / 27, 0, 2 / 27, 5 / 9, 1)],
    [['blue', '#0d5eaf'], ['white', W]], null, { a: [0.68, 0.5, 0.3] });
  C('hu', 'Hungary', hb([1, 1, 1], [0, 1, 2]), [['red', '#ce2939'], ['white', W], ['green', '#477050']]);
  C('is', 'Iceland', [...field(0), ...nordic(0.28, 0.44, 0.36, 0.64, 1), ...nordic(0.32, 0.4, 0.43, 0.57, 2)], [['blue', '#02529c'], ['white', W], ['red', '#dc1e35']], null, { sg: 'nordic-double', a: [0.14, 0.18, 0.28] });
  C('ie', 'Ireland', vb([1, 1, 1], [0, 1, 2]), [['green', '#169b62'], ['white', W], ['orange', '#ff883e']]);
  C('it', 'Italy', vb([1, 1, 1], [0, 1, 2]), [['green', '#009246'], ['white', W], ['red', '#ce2b37']]);
  C('lv', 'Latvia', hb([2, 1, 2], [0, 1, 0]), [['maroon', '#9e3039'], ['white', W]]);
  C('li', 'Liechtenstein', hb([1, 1], [0, 1]), [['blue', '#002b7f'], ['red', '#ce1126']], 'liechtenstein', { a: [0.25, 0.25, 0.36], bb: [0, 0, 0.5, 0.5] });
  C('lt', 'Lithuania', hb([1, 1, 1], [0, 1, 2]), [['yellow', '#fdb913'], ['green', '#006a44'], ['red', '#c1272d']]);
  C('lu', 'Luxembourg', hb([1, 1, 1], [0, 1, 2]), [['red', '#ef3340'], ['white', W], ['lightblue', '#00a2e1']]);
  C('mt', 'Malta', vb([1, 1], [0, 1]), [['white', W], ['red', '#cf142b']], 'malta', { a: [0.13, 0.17, 0.25], bb: [0, 0, 0.3, 0.38] });
  C('md', 'Moldova', vb([1, 1, 1], [0, 1, 2]), [['blue', '#0046ae'], ['yellow', '#ffd200'], ['red', '#cc092f']], 'moldova');
  C('mc', 'Monaco', hb([1, 1], [0, 1]), [['red', '#ce1126'], ['white', W]]);
  C('me', 'Montenegro', [...field(0), ...rect(0.033, 0.05, 0.934, 0.9, 1)], [['yellow', '#d4af3a'], ['red', '#c40308']], 'dh-eagle', { a: [0.5, 0.5, 0.7] });
  C('nl', 'Netherlands', hb([1, 1, 1], [0, 1, 2]), [['red', '#ae1c28'], ['white', W], ['blue', '#21468b']]);
  C('mk', 'North Macedonia', [...field(0),
    ...poly([[0.5, 0.5], [0, 0], [0.12, 0]], 1), ...poly([[0.5, 0.5], [0, 0], [0, 0.17]], 1),
    ...poly([[0.5, 0.5], [1, 0], [0.88, 0]], 1), ...poly([[0.5, 0.5], [1, 0], [1, 0.17]], 1),
    ...poly([[0.5, 0.5], [0, 1], [0.12, 1]], 1), ...poly([[0.5, 0.5], [0, 1], [0, 0.83]], 1),
    ...poly([[0.5, 0.5], [1, 1], [0.88, 1]], 1), ...poly([[0.5, 0.5], [1, 1], [1, 0.83]], 1),
    ...poly([[0.5, 0.5], [0.45, 0], [0.55, 0]], 1), ...poly([[0.5, 0.5], [0.45, 1], [0.55, 1]], 1),
    ...poly([[0.5, 0.5], [0, 0.42], [0, 0.58]], 1), ...poly([[0.5, 0.5], [1, 0.42], [1, 0.58]], 1),
    ...disc(0.5, 0.5, 0.2, 0), ...disc(0.5, 0.5, 0.17, 1)],
    [['red', '#d20000'], ['yellow', '#ffe600']], null, { a: [0.5, 0.5, 0.3] });
  C('no', 'Norway', [...field(0), ...nordic(0.273, 0.455, 0.375, 0.625, 1), ...nordic(0.318, 0.409, 0.4375, 0.5625, 2)], [['red', '#ba0c2f'], ['white', W], ['blue', '#00205b']], null, { sg: 'nordic-double', a: [0.14, 0.18, 0.28] });
  C('pl', 'Poland', hb([1, 1], [0, 1]), [['white', W], ['red', '#dc143c']]);
  C('pt', 'Portugal', vb([2, 3], [0, 1]), [['green', '#006600'], ['red', '#ff0000']], 'portugal', { a: [0.4, 0.5, 0.55] });
  C('ro', 'Romania', vb([1, 1, 1], [0, 1, 2]), [['blue', '#002b7f'], ['yellow', '#fcd116'], ['red', '#ce1126']]);
  C('ru', 'Russia', hb([1, 1, 1], [0, 1, 2]), [['white', W], ['blue', '#0039a6'], ['red', '#d52b1e']]);
  C('sm', 'San Marino', hb([1, 1], [0, 1]), [['white', W], ['lightblue', '#5eb6e4']], 'sanmarino', { a: [0.5, 0.5, 0.6] });
  C('rs', 'Serbia', hb([1, 1, 1], [0, 1, 2]), [['red', '#c6363c'], ['blue', '#0c4076'], ['white', W]], 'dh-eagle', { a: [0.35, 0.5, 0.62] });
  C('sk', 'Slovakia', hb([1, 1, 1], [0, 1, 2]), [['white', W], ['blue', '#0b4ea2'], ['red', '#ee1c25']], 'slovakia', { a: [0.33, 0.5, 0.56] });
  C('si', 'Slovenia', hb([1, 1, 1], [0, 1, 2]), [['white', W], ['blue', '#0000bf'], ['red', '#d50000']], 'slovenia', { a: [0.25, 0.34, 0.36] });
  C('es', 'Spain', hb([1, 2, 1], [0, 1, 0]), [['red', '#aa151b'], ['yellow', '#f1bf00']], 'spain', { a: [0.33, 0.5, 0.46] });
  C('se', 'Sweden', [...field(0), ...nordic(0.3125, 0.4375, 0.4, 0.6, 1)], [['blue', '#006aa7'], ['yellow', '#fecc00']], null, { sg: 'nordic', a: [0.15, 0.19, 0.3] });
  C('ch', 'Switzerland', [...field(0), ...rect(0.5 - 0.1 / 1.5, 0.19, 0.2 / 1.5, 0.62, 1), ...rect(0.5 - 0.31 / 1.5, 0.4, 0.62 / 1.5, 0.2, 1)], [['red', '#da291c'], ['white', W]], null, { a: [0.5, 0.5, 0.15] });
  C('ua', 'Ukraine', hb([1, 1], [0, 1]), [['blue', '#0057b7'], ['yellow', '#ffd700']]);
  C('gb', 'United Kingdom', ujack([0, 0, 1, 1], 0, 1, 2), [['blue', '#012169'], ['white', W], ['red', '#c8102e']], null, { a: [0.5, 0.5, 0.22], alt: ['Great Britain', 'Britain', 'UK', 'England'] });
  C('va', 'Vatican City', vb([1, 1], [0, 1]), [['yellow', '#ffe000'], ['white', W]], 'vatican', { a: [0.75, 0.5, 0.55], alt: ['Holy See'] });

  // ===================== AMERICAS =====================
  C('ag', 'Antigua and Barbuda', [...field(0), ...poly([[0, 0], [1, 0], [0.79, 0.42], [0.21, 0.42]], 1), ...poly([[0.21, 0.42], [0.79, 0.42], [0.71, 0.58], [0.29, 0.58]], 2), ...poly([[0.29, 0.58], [0.71, 0.58], [0.5, 1]], 3)],
    [['red', '#ce1126'], ['black', K], ['blue', '#0072c6'], ['white', W], ['yellow', '#fcd116']], 'antigua', { a: [0.5, 0.27, 0.3], bb: [0.2, 0, 0.8, 0.43] });
  C('ar', 'Argentina', hb([1, 1, 1], [0, 1, 0]), [['lightblue', '#74acdf'], ['white', W], ['yellow', '#f6b40e']], 'sun-of-may', { a: [0.5, 0.5, 0.3] });
  C('bs', 'Bahamas', [...hb([1, 1, 1], [0, 1, 0]), ...tri(0.42, 2)], [['lightblue', '#00778b'], ['yellow', '#ffc72c'], ['black', K]], null, { a: [0.62, 0.5, 0.3] });
  C('bb', 'Barbados', vb([1, 1, 1], [0, 1, 0]), [['blue', '#00267f'], ['yellow', '#ffc726'], ['black', K]], 'barbados', { a: [0.5, 0.5, 0.5] });
  C('bz', 'Belize', hb([1, 8, 1], [0, 1, 0]), [['red', '#ce1126'], ['blue', '#003f87']], 'belize', { a: [0.5, 0.5, 0.7] });
  C('bo', 'Bolivia', hb([1, 1, 1], [0, 1, 2]), [['red', '#d52b1e'], ['yellow', '#f9e300'], ['green', '#007934']], 'bolivia', { a: [0.5, 0.5, 0.36] });
  C('br', 'Brazil', [...field(0), ...poly([[0.085, 0.5], [0.5, 0.121], [0.915, 0.5], [0.5, 0.879]], 1)], [['green', '#009c3b'], ['yellow', '#ffdf00'], ['blue', '#002776'], ['white', W]], 'brazil', { a: [0.5, 0.5, 0.5] });
  C('ca', 'Canada', vb([1, 2, 1], [0, 1, 0]), [['red', '#d52b1e'], ['white', W]], 'canada', { a: [0.5, 0.5, 0.6] });
  C('cl', 'Chile', [...hb([1, 1], [0, 1]), ...rect(0, 0, 1 / 3, 0.5, 2)], [['white', W], ['red', '#d52b1e'], ['blue', '#0039a6']], 'star1', { a: [1 / 6, 0.25, 0.3], bb: [0, 0, 0.34, 0.5] });
  C('co', 'Colombia', hb([2, 1, 1], [0, 1, 2]), [['yellow', '#fcd116'], ['blue', '#003893'], ['red', '#ce1126']]);
  C('cr', 'Costa Rica', hb([1, 1, 2, 1, 1], [0, 1, 2, 1, 0]), [['blue', '#002b7f'], ['white', W], ['red', '#ce1126']]);
  C('cu', 'Cuba', [...stripes(5, [0, 1]), ...tri(0.45, 2)], [['blue', '#002a8f'], ['white', W], ['red', '#cb1515']], 'star1', { a: [0.15, 0.5, 0.26] });
  C('dm', 'Dominica', [...field(0), ...vb([1, 1, 1], [1, 2, 3], [0.42, 0, 0.16, 1]), ...hb([1, 1, 1], [1, 2, 3], [0, 0.38, 1, 0.24])],
    [['green', '#006b3f'], ['yellow', '#fcd116'], ['black', K], ['white', W], ['red', '#d41c30']], 'dominica', { a: [0.5, 0.5, 0.6] });
  C('do', 'Dominican Republic', [...field(2), ...rect(0, 0, 0.4535, 0.43, 0), ...rect(0.5465, 0, 0.4535, 0.43, 1), ...rect(0, 0.57, 0.4535, 0.43, 1), ...rect(0.5465, 0.57, 0.4535, 0.43, 0)],
    [['blue', '#002d62'], ['red', '#ce1126'], ['white', W]], 'domrep', { a: [0.5, 0.5, 0.3], bb: [0.4, 0.36, 0.6, 0.64] });
  C('ec', 'Ecuador', hb([2, 1, 1], [0, 1, 2]), [['yellow', '#ffdd00'], ['blue', '#034ea2'], ['red', '#ed1c24']], 'ecuador', { a: [0.5, 0.5, 0.5] });
  C('sv', 'El Salvador', hb([1, 1, 1], [0, 1, 0]), [['blue', '#0047ab'], ['white', W]], 'elsalvador', { a: [0.5, 0.5, 0.33] });
  C('gd', 'Grenada', [...field(0), ...rect(0.08, 0.12, 0.84, 0.76, 1), ...poly([[0.08, 0.12], [0.5, 0.5], [0.08, 0.88]], 2), ...poly([[0.92, 0.12], [0.5, 0.5], [0.92, 0.88]], 2)],
    [['red', '#ce1126'], ['yellow', '#fcd116'], ['green', '#007a5e']], 'grenada', { a: [0.5, 0.5, 0.3] });
  C('gt', 'Guatemala', vb([1, 1, 1], [0, 1, 0]), [['lightblue', '#4997d0'], ['white', W]], 'guatemala', { a: [0.5, 0.5, 0.45] });
  C('gy', 'Guyana', [...field(0), ...tri(1, 1), ['p', [[0, 0.035], [0.95, 0.5], [0, 0.965]], 2], ...tri(0.5, 3), ['p', [[0, 0.045], [0.46, 0.5], [0, 0.955]], 4]],
    [['green', '#009e49'], ['white', W], ['yellow', '#fcd116'], ['black', K], ['red', '#ce1126']], null, { a: [0.16, 0.5, 0.25] });
  C('ht', 'Haiti', hb([1, 1], [0, 1]), [['blue', '#00209f'], ['red', '#d21034']], 'haiti', { a: [0.5, 0.5, 0.45] });
  C('hn', 'Honduras', hb([1, 1, 1], [0, 1, 0]), [['blue', '#0d3b99'], ['white', W]], 'honduras', { a: [0.5, 0.5, 0.3] });
  C('jm', 'Jamaica', [...field(0), ...poly([[0, 0], [0.5, 0.5], [0, 1]], 1), ...poly([[1, 0], [0.5, 0.5], [1, 1]], 1), ...band(0, 0, 1, 1, 0.16, 2), ...band(0, 1, 1, 0, 0.16, 2)],
    [['green', '#009b3a'], ['black', K], ['yellow', '#fed100']], null, { sg: 'saltire-quarters', a: [0.5, 0.2, 0.25] });
  C('mx', 'Mexico', vb([1, 1, 1], [0, 1, 2]), [['green', '#006847'], ['white', W], ['red', '#ce1126']], 'mexico', { a: [0.5, 0.5, 0.45] });
  C('ni', 'Nicaragua', hb([1, 1, 1], [0, 1, 0]), [['blue', '#0067c6'], ['white', W]], 'nicaragua', { a: [0.5, 0.5, 0.3] });
  C('pa', 'Panama', [...field(0), ...rect(0.5, 0, 0.5, 0.5, 1), ...rect(0, 0.5, 0.5, 0.5, 2)], [['white', W], ['red', '#da121a'], ['blue', '#072357']], 'star2', { a: [0.25, 0.25, 0.3] });
  C('py', 'Paraguay', hb([1, 1, 1], [0, 1, 2]), [['red', '#d52b1e'], ['white', W], ['blue', '#0038a8']], 'paraguay', { a: [0.5, 0.5, 0.3] });
  C('pe', 'Peru', vb([1, 1, 1], [0, 1, 0]), [['red', '#d91023'], ['white', W]]);
  C('kn', 'Saint Kitts and Nevis', [...field(0), ...poly([[1, 0], [1, 1], [0, 1]], 3), ...band(0, 1, 1, 0, 0.42, 1), ...band(0, 1, 1, 0, 0.3, 2)],
    [['green', '#009e49'], ['yellow', '#fcd116'], ['black', K], ['red', '#ce1126'], ['white', W]], 'star2', { a: [0.5, 0.5, 0.25], bb: [0.2, 0.2, 0.8, 0.8] });
  C('lc', 'Saint Lucia', [...field(0), ...poly([[0.5, 0.08], [0.72, 0.92], [0.28, 0.92]], 1), ...poly([[0.5, 0.17], [0.68, 0.92], [0.32, 0.92]], 2), ...poly([[0.5, 0.5], [0.72, 0.92], [0.28, 0.92]], 3)],
    [['lightblue', '#65cfff'], ['white', W], ['black', K], ['yellow', '#fcd116']], null, { a: [0.17, 0.25, 0.3] });
  C('vc', 'Saint Vincent and the Grenadines', vb([1, 2, 1], [0, 1, 2]), [['blue', '#002674'], ['yellow', '#fcd116'], ['green', '#009e60']], 'stvincent', { a: [0.5, 0.5, 0.5] });
  C('sr', 'Suriname', hb([2, 1, 4, 1, 2], [0, 1, 2, 1, 0]), [['green', '#377e3f'], ['white', W], ['red', '#b40a2d'], ['yellow', '#ecc81d']], 'star1');
  C('tt', 'Trinidad and Tobago', [...field(0), ...band(0, 0, 1, 1, 0.34, 1), ...band(0, 0, 1, 1, 0.24, 2)], [['red', '#ce1126'], ['white', W], ['black', K]], null, { a: [0.75, 0.25, 0.3] });
  C('us', 'United States', [...stripes(13, [0, 1]), ...rect(0, 0, 0.5, 7 / 13, 2)], [['red', '#b22234'], ['white', W], ['blue', '#3c3b6e']], 'usa', { a: [0.25, 0.27, 0.46], alt: ['USA', 'United States of America', 'America'] });
  C('uy', 'Uruguay', [...stripes(9, [0, 1]), ...rect(0, 0, 0.37, 5 / 9, 0)], [['white', W], ['blue', '#0038a8'], ['yellow', '#fcd116']], 'sun-of-may', { a: [0.185, 0.278, 0.42], bb: [0, 0, 0.39, 0.57] });
  C('ve', 'Venezuela', hb([1, 1, 1], [0, 1, 2]), [['yellow', '#ffcc00'], ['blue', '#00247d'], ['red', '#cf142b'], ['white', W]], 'venezuela');

  // ===================== OCEANIA =====================
  C('au', 'Australia', [...field(0), ...ujack([0, 0, 0.5, 0.5], 0, 1, 2)], [['blue', '#012169'], ['white', W], ['red', '#e4002b']], 'southern-cross', { a: [0.75, 0.5, 0.75], bb: [[0, 0.5, 0.5, 1], [0.5, 0, 1, 1]] });
  C('fj', 'Fiji', [...field(0), ...ujack([0, 0, 0.5, 0.5], 1, 2, 3)], [['lightblue', '#68bfe5'], ['blue', '#012169'], ['white', W], ['red', '#ce1126']], 'fiji', { a: [0.75, 0.52, 0.5], bb: [0.52, 0.2, 0.98, 0.85] });
  C('ki', 'Kiribati', [...rect(0, 0, 1, 0.55, 0), ...hb([1, 1, 1, 1, 1, 1], [1, 2, 1, 2, 1, 2], [0, 0.55, 1, 0.45])], [['red', '#ce1126'], ['blue', '#003f87'], ['white', W], ['yellow', '#fcd116']], 'kiribati', { a: [0.5, 0.27, 0.42], bb: [0, 0, 1, 0.52] });
  C('mh', 'Marshall Islands', [...field(0), ['p', [[0, 1], [1, 0], [1, 0.2], [0, 1]], 1], ['p', [[0, 1], [1, 0.2], [1, 0.4]], 2]], [['blue', '#003893'], ['orange', '#dd7500'], ['white', W]], 'marshall', { a: [0.22, 0.28, 0.42], bb: [0, 0, 0.45, 0.6] });
  C('fm', 'Micronesia', field(0), [['lightblue', '#75b2dd'], ['white', W]], 'micronesia');
  C('nr', 'Nauru', [...field(0), ...rect(0, 0.4583, 1, 0.0833, 1)], [['blue', '#002b7f'], ['yellow', '#ffc61e'], ['white', W]], 'nauru', { a: [0.25, 0.75, 0.3], bb: [0, 0.55, 0.5, 1] });
  C('nz', 'New Zealand', [...field(0), ...ujack([0, 0, 0.5, 0.5], 0, 1, 2)], [['blue', '#00247d'], ['white', W], ['red', '#cc142b']], 'southern-cross', { a: [0.75, 0.5, 0.75], bb: [0.5, 0, 1, 1] });
  C('pw', 'Palau', [...field(0), ...disc(0.45, 0.5, 0.3, 1)], [['lightblue', '#4aadd6'], ['yellow', '#ffde00']], null, { sg: 'disc-offset' });
  C('pg', 'Papua New Guinea', [...field(0), ...poly([[0, 0], [1, 1], [0, 1]], 1)], [['red', '#ce1126'], ['black', K], ['yellow', '#fcd116'], ['white', W]], 'png', { a: [0.5, 0.5, 0.8] });
  C('ws', 'Samoa', [...field(0), ...rect(0, 0, 0.5, 0.5, 1)], [['red', '#ce1126'], ['blue', '#002b7f'], ['white', W]], 'southern-cross', { a: [0.25, 0.25, 0.4], bb: [0, 0, 0.5, 0.5] });
  C('sb', 'Solomon Islands', [...field(0), ...poly([[1, 0], [1, 1], [0, 1]], 1), ...band(0, 1, 1, 0, 0.09, 2)], [['blue', '#0051ba'], ['green', '#215b33'], ['yellow', '#fcd116'], ['white', W]], 'solomon', { a: [0.2, 0.25, 0.36], bb: [0, 0, 0.5, 0.48] });
  C('to', 'Tonga', [...field(0), ...rect(0, 0, 0.4167, 0.5, 1), ...rect(0.1683, 0.07, 0.08, 0.36, 0), ...rect(0.0883, 0.19, 0.24, 0.12, 0)], [['red', '#c10000'], ['white', W]], null, { a: [0.7, 0.6, 0.35] });
  C('tv', 'Tuvalu', [...field(0), ...ujack([0, 0, 0.5, 0.5], 1, 2, 3)], [['lightblue', '#009ed2'], ['blue', '#012169'], ['white', W], ['red', '#c8102e']], 'tuvalu', { a: [0.75, 0.5, 0.75], bb: [0.5, 0, 1, 1] });
  C('vu', 'Vanuatu', [...rect(0, 0, 1, 0.5, 0), ...rect(0, 0.5, 1, 0.5, 1),
    ...poly([[0, 0], [0.06, 0], [0.47, 0.43], [1, 0.43], [1, 0.57], [0.47, 0.57], [0.06, 1], [0, 1]], 2),
    ...poly([[0, 0.07], [0.43, 0.46], [1, 0.46], [1, 0.54], [0.43, 0.54], [0, 0.93]], 3)],
    [['red', '#d21034'], ['green', '#009543'], ['yellow', '#fdce12'], ['black', K]], 'vanuatu', { a: [0.15, 0.5, 0.36], bb: [0, 0.2, 0.36, 0.8] });


  // extraction tuning (only used by the offline emblem extractor): bb = search box, key = palette
  // indices treated as background, th = difference threshold
  const FIX = {
    ao: { bb: [0.15, 0.2, 0.75, 0.8], key: [0, 1] }, bi: { bb: [0.38, 0.32, 0.62, 0.68], key: [2] }, km: { bb: [0.02, 0.15, 0.3, 0.85], key: [0, 2, 3, 4] },
    cv: { key: [0, 1, 2] }, dj: { bb: [0.05, 0.3, 0.3, 0.7], key: [0, 1, 2] }, pa: { bb: [[0.12, 0.1, 0.38, 0.4], [0.62, 0.6, 0.88, 0.9]] },
    uy: { bb: [0, 0, 0.34, 0.5] }, mh: { bb: [0, 0, 0.45, 0.6], key: [0, 1], dt: 2 }, sb: { bb: [0, 0, 0.5, 0.48], key: [0, 1, 2] },
    gq: { bb: [0.38, 0.25, 0.68, 0.75] }, gw: { bb: [0, 0.25, 0.3, 0.75] },
    lr: { bb: [0.03, 0.06, 0.3, 0.4] }, mr: { bb: [0.2, 0.2, 0.8, 0.8] }, mz: { bb: [0.02, 0.3, 0.26, 0.72], key: [4] },
    na: { bb: [0, 0, 0.42, 0.5], key: [0, 1, 2, 3] }, st: { bb: [0.35, 0.3, 0.95, 0.7], key: [0, 1, 2] }, ss: { bb: [0.04, 0.3, 0.36, 0.7], key: ['#00b6f2', 0, 1, 2, 3] },
    tg: { bb: [0.03, 0.06, 0.33, 0.55] }, ug: { bb: [0.33, 0.2, 0.67, 0.8] }, zm: { bb: [0.7, 0, 1, 0.32] },
    zw: { bb: [0.03, 0.28, 0.25, 0.72], key: [4] }, bn: { bb: [0.25, 0.1, 0.75, 0.9], key: [0, 1, 2] },
    jo: { bb: [0.05, 0.38, 0.25, 0.62], key: [3] }, mv: { bb: [0.3, 0.3, 0.75, 0.7] }, np: { bb: [0.045, 0.22, 0.25, 0.9], key: [0, 1, '#808080', '#ce0000', '#003893', '#000063'] },
    kp: { bb: [0.22, 0.3, 0.44, 0.7], key: [1] }, om: { bb: [0, 0, 0.22, 0.3], key: [1] }, pk: { bb: [0.3, 0.1, 0.95, 0.9] },
    ph: { bb: [0, 0, 0.5, 1], key: [0, 1, 2] }, lk: { bb: [0.4, 0.12, 0.92, 0.88] }, tl: { bb: [0, 0.2, 0.4, 0.8], key: [0, 1, 2] },
    uz: { bb: [0, 0, 0.5, 0.3] }, ad: { bb: [0.38, 0.25, 0.62, 0.75] }, by: { bb: [0, 0, 0.19, 1] }, ba: { key: [0, 1] },
    mt: { bb: [0.06, 0.06, 0.44, 0.46], th: -1 }, si: { bb: [0.1, 0.1, 0.4, 0.55] }, hn: { bb: [0.25, 0.36, 0.75, 0.64] },
    ag: { bb: [0.25, 0.05, 0.75, 0.37] }, br: { bb: [0.22, 0.12, 0.78, 0.88], key: [0, 1] }, ca: { bb: [0.28, 0.1, 0.72, 0.9] },
    cl: { bb: [0.02, 0.03, 0.3, 0.47] }, cu: { bb: [0.03, 0.3, 0.25, 0.7], key: [2] }, dm: { bb: [0.3, 0.25, 0.7, 0.75] },
    do: { bb: [0.42, 0.38, 0.58, 0.62] }, gd: { bb: [0.15, 0.3, 0.6, 0.7] }, kn: { bb: null, key: [0, 1, 2, 3] },
    vc: { bb: [0.3, 0.15, 0.7, 0.85] }, us: { bb: [0, 0, 0.57, 0.54], key: [2] }, vu: { bb: [0.03, 0.33, 0.235, 0.67], key: [3] },
  };
  for (const c of list) if (FIX[c.code]) Object.assign(c, FIX[c.code]);
  // coats of arms and seals: areas they enclose belong to the emblem, even where they match the field colour
  const FILL = ['et', 'eg', 'mx', 'gt', 'sv', 'ni', 'py', 'bo', 'ec', 'ad', 'md', 'es', 'pt', 'sm', 'hr', 'sk', 'rs', 'me', 'si', 'va',
    'do', 'bz', 'gq', 'ke', 'sz', 'lk', 'zm', 'zw', 'mz', 'dm', 'kh', 'af', 'ug'];
  for (const c of list) if (FILL.includes(c.code)) c.fill = true;
  // seals drawn on a field-coloured ground with gaps in their outline: close the gaps first (pixels at 1280px)
  for (const [code, px] of [['eg', 14], ['mx', 10], ['gt', 12], ['sv', 10], ['ni', 10]]) list.find((c) => c.code === code).fill = px;
  // Paraguay's round seal is cut out as a whole disc
  Object.assign(list.find((c) => c.code === 'py'), { bb: [0.414, 0.385, 0.586, 0.615], oval: true, fill: false });

  // emblem groups that hold more than one country get a readable label for the result screen
  const GROUP_LABELS = {
    'star1': 'a single star', 'star2': 'two stars', 'crescent-star': 'a crescent and star',
    'dh-eagle': 'a double-headed eagle', 'sun-of-may': 'the Sun of May', 'southern-cross': 'the Southern Cross',
  };

  const api = { COUNTRIES: list, GROUP_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FFData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
