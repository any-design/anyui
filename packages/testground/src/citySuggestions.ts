export const cities = ['Beijing', 'Berlin', 'Boston', 'Singapore', 'Sydney', '上海', '北京'];

export async function fetchCities(query: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch(import.meta.env.BASE_URL + 'cities.json', { signal });
  if (!response.ok) throw new Error(response.statusText);
  const names: string[] = await response.json();
  return names.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
}
