import { useState, useEffect } from 'react';

// Ikon dan tema kita pindahkan ke luar komponen agar tidak dibuat ulang setiap render
const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

const weatherThemes = {
    'clear': 'sunny-bg',
    'clouds': 'cloudy-bg',
    'rain': 'rainy-bg',
    'drizzle': 'rainy-bg',
    'thunderstorm': 'rainy-bg',
    'snow': 'snowy-bg',
    'mist': 'cloudy-bg',
    'fog': 'cloudy-bg',
    'haze': 'cloudy-bg'
};


function App() {
    // State untuk menyimpan semua data dinamis
    const [city, setCity] = useState('Jakarta');
    const [currentWeather, setCurrentWeather] = useState(null);
    const [forecast, setForecast] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dateTime, setDateTime] = useState(new Date());
    const [isDarkMode, setIsDarkMode] = useState(false);

    const API_KEY = 'd53cb8cf9595dd6756048dd97859840c'; // Ganti dengan API Key Anda jika perlu
    const BASE_URL = 'https://api.openweathermap.org/data/2.5';

    // useEffect untuk fetching data cuaca
    useEffect(() => {
        if (!city) return;

        const fetchWeatherData = async () => {
            setLoading(true);
            setError(null);
            setCurrentWeather(null);
            setForecast([]);

            try {
                const currentUrl = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric&lang=id`;
                const forecastUrl = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=id`;

                const [currentResponse, forecastResponse] = await Promise.all([
                    fetch(currentUrl),
                    fetch(forecastUrl)
                ]);

                if (!currentResponse.ok || !forecastResponse.ok) {
                    throw new Error('Kota tidak ditemukan atau terjadi kesalahan.');
                }

                const currentData = await currentResponse.json();
                const forecastData = await forecastResponse.json();

                setCurrentWeather(currentData);
                
                // Proses data perkiraan untuk mengambil satu data per hari
                const dailyForecasts = [];
                const processedDates = new Set();
                forecastData.list.forEach(item => {
                    const date = new Date(item.dt * 1000).toDateString();
                    if (!processedDates.has(date) && dailyForecasts.length < 5) {
                        dailyForecasts.push(item);
                        processedDates.add(date);
                    }
                });
                setForecast(dailyForecasts);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchWeatherData();
    }, [city]); // <-- Hook ini akan berjalan setiap kali nilai 'city' berubah

    // useEffect untuk jam yang berjalan
    useEffect(() => {
        const timer = setInterval(() => {
            setDateTime(new Date());
        }, 1000);
        return () => clearInterval(timer); // <-- Cleanup function untuk membersihkan interval
    }, []);

    // useEffect untuk Dark Mode
    useEffect(() => {
        const body = document.body;
        if (localStorage.getItem('darkMode') === 'enabled') {
            setIsDarkMode(true);
            body.classList.add('dark-mode');
        }

        // Cleanup: hapus class saat komponen unmount
        return () => {
             body.classList.remove('dark-mode');
        }
    }, []);

    const toggleDarkMode = () => {
        const body = document.body;
        if (isDarkMode) {
            body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'disabled');
        } else {
            body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'enabled');
        }
        setIsDarkMode(!isDarkMode);
    };

    // useEffect untuk mengubah background berdasarkan cuaca
    useEffect(() => {
        const body = document.body;
        // Hapus semua tema sebelumnya
        Object.values(weatherThemes).forEach(theme => body.classList.remove(theme));

        if (currentWeather) {
            const weatherMain = currentWeather.weather[0].main.toLowerCase();
            const theme = weatherThemes[weatherMain];
            if (theme) {
                body.classList.add(theme);
            }
        }
    }, [currentWeather]);


    const handleSearch = (e) => {
        e.preventDefault();
        const searchInput = e.target.elements.cityInput.value.trim();
        if (searchInput) {
            setCity(searchInput);
        }
    };
    
    const getCurrentLocation = () => {
      if (!navigator.geolocation) {
        setError("Geolocation tidak didukung oleh browser Anda");
        return;
      }

      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const url = `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=id`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Gagal mengambil data dari lokasi Anda.");
            const data = await response.json();
            setCity(data.name); // Memicu useEffect utama untuk fetch semua data
          } catch(err) {
            setError(err.message);
            setLoading(false);
          }
        },
        () => {
          setError("Tidak dapat mengakses lokasi Anda. Mohon izinkan akses.");
          setLoading(false);
        }
      );
    };

    return (
        <div className={`gradient-bg transition-all duration-1000 min-h-screen ${isDarkMode ? 'dark-mode' : ''}`}>
            <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 lg:py-8 min-h-screen">
                {/* Header */}
                <header className="text-center mb-6 sm:mb-8 px-2">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 sm:mb-4">
                        Check.Cuaca
                    </h1>
                    <div className="text-white/90 text-lg sm:text-xl mb-1 sm:mb-2">
                        {dateTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <div className="text-white/70 text-base sm:text-lg">
                        {dateTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
                    </div>
                    <p className="text-white/80 text-sm sm:text-base lg:text-lg mt-3 sm:mt-4 max-w-2xl mx-auto px-4">
                        Dapatkan Informasi Cuaca Secara Real-time di Kota Anda
                    </p>
                </header>

                {/* Dark Mode Toggle */}
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
                    <button onClick={toggleDarkMode} className="p-2 sm:p-3 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white rounded-full transition-all duration-300 backdrop-blur-md border border-white/30 touch-manipulation" title="Toggle Dark Mode">
                       {isDarkMode ? (
                         <svg width="18" height="18" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                       ) : (
                         <svg width="18" height="18" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                       )}
                    </button>
                </div>

                {/* Search Section */}
                <form onSubmit={handleSearch} className="max-w-sm sm:max-w-md mx-auto mb-6 sm:mb-8 px-4">
                    <div className="flex gap-2">
                        <input type="text" id="cityInput" name="cityInput" placeholder="Masukkan nama kota..." className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-lg bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 touch-manipulation" />
                        <button type="submit" className="px-3 sm:px-6 py-2.5 sm:py-3 bg-white/30 hover:bg-white/40 active:bg-white/50 text-white rounded-lg transition-all duration-300 backdrop-blur-md border border-white/30 touch-manipulation">
                            <svg width="18" height="18" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        </button>
                        <button type="button" onClick={getCurrentLocation} className="px-3 sm:px-6 py-2.5 sm:py-3 bg-white/30 hover:bg-white/40 active:bg-white/50 text-white rounded-lg transition-all duration-300 backdrop-blur-md border border-white/30 touch-manipulation" title="Gunakan lokasi saya">
                            <svg width="18" height="18" className="sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        </button>
                    </div>
                </form>

                {/* Conditional Rendering untuk Loading, Error, dan Data */}
                {loading && (
                    <div className="text-center px-4">
                        <div className="loading text-white text-lg sm:text-xl flex items-center justify-center gap-2 sm:gap-3">
                            <svg width="20" height="20" className="sm:w-6 sm:h-6 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
                            <span className="text-sm sm:text-base">Memuat data cuaca...</span>
                        </div>
                    </div>
                )}

                {error && (
                     <div className="max-w-xs sm:max-w-md mx-auto mb-6 sm:mb-8 px-4">
                        <div className="bg-red-500/20 backdrop-blur-md border border-red-300/30 text-white px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-center">
                            <span className="text-sm sm:text-base">{error}</span>
                        </div>
                    </div>
                )}
                
                {/* Current Weather */}
                {currentWeather && !loading && (
                    <div className="px-4">
                        <div className="weather-card rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 max-w-xs sm:max-w-lg lg:max-w-2xl mx-auto">
                            <div className="text-center">
                                <div className="weather-icon text-5xl sm:text-6xl lg:text-8xl mb-3 sm:mb-4">{weatherIcons[currentWeather.weather[0].icon] || '🌤️'}</div>
                                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1 sm:mb-2">{currentWeather.name}, {currentWeather.sys.country}</h2>
                                <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-3 sm:mb-4">{Math.round(currentWeather.main.temp)}°C</div>
                                <div className="text-base sm:text-lg lg:text-xl text-white/80 mb-4 sm:mb-6">{currentWeather.weather[0].description.charAt(0).toUpperCase() + currentWeather.weather[0].description.slice(1)}</div>
                                
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 text-center">
                                    <div className="bg-white/10 rounded-lg p-2.5 sm:p-3 lg:p-4">
                                        <div className="text-white/70 text-xs sm:text-sm">Terasa Seperti</div>
                                        <div className="text-white font-bold text-sm sm:text-base lg:text-lg">{Math.round(currentWeather.main.feels_like)}°C</div>
                                    </div>
                                    <div className="bg-white/10 rounded-lg p-2.5 sm:p-3 lg:p-4">
                                        <div className="text-white/70 text-xs sm:text-sm">Kelembaban</div>
                                        <div className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentWeather.main.humidity}%</div>
                                    </div>
                                    <div className="bg-white/10 rounded-lg p-2.5 sm:p-3 lg:p-4">
                                        <div className="text-white/70 text-xs sm:text-sm">Angin</div>
                                        <div className="text-white font-bold text-sm sm:text-base lg:text-lg">{Math.round(currentWeather.wind.speed * 3.6)} km/h</div>
                                    </div>
                                    <div className="bg-white/10 rounded-lg p-2.5 sm:p-3 lg:p-4">
                                        <div className="text-white/70 text-xs sm:text-sm">Tekanan</div>
                                        <div className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentWeather.main.pressure} hPa</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* 5-Day Forecast */}
                {forecast.length > 0 && !loading && (
                    <div className="px-4">
                        <h3 className="text-xl sm:text-2xl font-bold text-white text-center mb-4 sm:mb-6">Perkiraan Cuaca</h3>
                        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 max-w-xs xs:max-w-sm sm:max-w-4xl lg:max-w-6xl mx-auto">
                           {forecast.map((item, index) => (
                               <div key={item.dt} className="forecast-item weather-card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 text-center" style={{ animationDelay: `${index * 0.1}s`}}>
                                    <div className="text-white/80 font-medium mb-2 text-sm sm:text-base">
                                        {new Date(item.dt * 1000).toLocaleDateString('id-ID', { weekday: 'short' })}
                                    </div>
                                    <div className="text-2xl sm:text-3xl lg:text-4xl mb-2 sm:mb-3 weather-icon">{weatherIcons[item.weather[0].icon] || '🌤️'}</div>
                                    <div className="text-white font-bold text-lg sm:text-xl mb-1">{Math.round(item.main.temp)}°C</div>
                                    <div className="text-white/70 text-xs sm:text-sm">{item.weather[0].description}</div>
                                    <div className="text-white/60 text-xs mt-1 sm:mt-2">💧 {item.main.humidity}%</div>
                               </div>
                           ))}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <footer className="text-center py-4 sm:py-6 mt-6 sm:mt-8 px-4">
                    <p className="text-white/60 text-xs sm:text-sm">@BS. Data diperoleh dari OpenWeatherMap.</p>
                </footer>
            </div>
        </div>
    );
}

export default App;