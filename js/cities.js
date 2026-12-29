const ROMANIAN_CITIES = [
  { name: "Бухарест", latitude: 44.4268, longitude: 26.1025 },
  { name: "Клуж-Напока", latitude: 46.7712, longitude: 23.6236 },
  { name: "Тимишоара", latitude: 45.7489, longitude: 21.2087 },
  { name: "Яссы", latitude: 47.1585, longitude: 27.6014 },
  { name: "Констанца", latitude: 44.1598, longitude: 28.6348 },
  { name: "Брашов", latitude: 45.6427, longitude: 25.5887 },
  { name: "Крайова", latitude: 44.3302, longitude: 23.7949 },
  { name: "Галац", latitude: 45.4353, longitude: 28.0080 },
  { name: "Плоешти", latitude: 44.9367, longitude: 26.0129 },
  { name: "Орадя", latitude: 47.0722, longitude: 21.9211 },
  { name: "Сибиу", latitude: 45.7936, longitude: 24.1468 },
  { name: "Бакэу", latitude: 46.567, longitude: 26.9136 },
  { name: "Арад", latitude: 46.1866, longitude: 21.3123 },
  { name: "Питешти", latitude: 44.8565, longitude: 24.8692 },
  { name: "Тыргу-Муреш", latitude: 46.5456, longitude: 24.5626 },
  { name: "Байя-Маре", latitude: 47.6594, longitude: 23.5852 },
  { name: "Бузау", latitude: 45.1371, longitude: 26.817 },
  { name: "Сату-Маре", latitude: 47.79, longitude: 22.89 },
  { name: "Ботошани", latitude: 47.7486, longitude: 26.6693 },
  { name: "Сучава", latitude: 47.6635, longitude: 26.2732 },
];

function searchCities(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }
  return ROMANIAN_CITIES.filter(function (city) {
    return city.name.toLowerCase().includes(q);
  });
}

function findCity(name) {
  const q = name.trim().toLowerCase();
  return ROMANIAN_CITIES.find(function (city) {
    return city.name.toLowerCase() === q;
  }) || null;
}
