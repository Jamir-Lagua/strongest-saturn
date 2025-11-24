// Historical Data Viewer Script
// Loads and displays historical weather data from Science Garden dataset

const historicalData = [
    // 2012 Data
    {year: 2012, month: 1, rainfall: 41.2, tmax: 31.1, tmin: 22.2, tmean: 26.6, rh: 81, windSpeed: 1},
    {year: 2012, month: 2, rainfall: 128.6, tmax: 31.3, tmin: 22.1, tmean: 26.7, rh: 78, windSpeed: 1},
    {year: 2012, month: 3, rainfall: 195.5, tmax: 31.8, tmin: 22.9, tmean: 27.4, rh: 75, windSpeed: 1},
    {year: 2012, month: 4, rainfall: 2, tmax: 34.8, tmin: 23.9, tmean: 29.4, rh: 70, windSpeed: 1},
    {year: 2012, month: 5, rainfall: 327.7, tmax: 33.9, tmin: 25.1, tmean: 29.5, rh: 80, windSpeed: 1},
    {year: 2012, month: 6, rainfall: 313.2, tmax: 32, tmin: 25, tmean: 28.5, rh: 82, windSpeed: 1},
    {year: 2012, month: 7, rainfall: 886.4, tmax: 31.4, tmin: 24.3, tmean: 27.8, rh: 86, windSpeed: 1},
    {year: 2012, month: 8, rainfall: 1387.2, tmax: 30.1, tmin: 24.4, tmean: 27.3, rh: 87, windSpeed: 1},
    {year: 2012, month: 9, rainfall: 736.1, tmax: 31.2, tmin: 24.6, tmean: 27.9, rh: 86, windSpeed: 1},
    {year: 2012, month: 10, rainfall: 339.1, tmax: 31.7, tmin: 23.3, tmean: 27.6, rh: 78, windSpeed: 1},
    {year: 2012, month: 11, rainfall: 26.7, tmax: 32.8, tmin: 22.9, tmean: 27.9, rh: 76, windSpeed: 1},
    {year: 2012, month: 12, rainfall: 48, tmax: 31.9, tmin: 22.9, tmean: 27.5, rh: 76, windSpeed: 1},
    
    // 2013 Data
    {year: 2013, month: 1, rainfall: 47, tmax: 30.3, tmin: 21.6, tmean: 26, rh: 76, windSpeed: 1},
    {year: 2013, month: 2, rainfall: 89, tmax: 32, tmin: 22.3, tmean: 27.2, rh: 72, windSpeed: 1},
    {year: 2013, month: 3, rainfall: 132.1, tmax: 32.7, tmin: 22.9, tmean: 27.8, rh: 75, windSpeed: 1},
    {year: 2013, month: 4, rainfall: 47.5, tmax: 35.1, tmin: 24.6, tmean: 29.9, rh: 70, windSpeed: 1},
    {year: 2013, month: 5, rainfall: 169.9, tmax: 34.4, tmin: 25.2, tmean: 29.8, rh: 76, windSpeed: 1},
    {year: 2013, month: 6, rainfall: 552.8, tmax: 33.3, tmin: 25, tmean: 29.2, rh: 83, windSpeed: 1},
    {year: 2013, month: 7, rainfall: 222, tmax: 32.4, tmin: 24.5, tmean: 28.5, rh: 84, windSpeed: 1},
    {year: 2013, month: 8, rainfall: 972.4, tmax: 30.7, tmin: 24.4, tmean: 27.6, rh: 88, windSpeed: 1},
    {year: 2013, month: 9, rainfall: 684.2, tmax: 30.9, tmin: 24.4, tmean: 27.7, rh: 89, windSpeed: 1},
    {year: 2013, month: 10, rainfall: 356.7, tmax: 31.1, tmin: 23.4, tmean: 27.2, rh: 84, windSpeed: 1},
    {year: 2013, month: 11, rainfall: 89.8, tmax: 31.4, tmin: 23.3, tmean: 27.4, rh: 83, windSpeed: 1},
    {year: 2013, month: 12, rainfall: 116.2, tmax: 31, tmin: 22.9, tmean: 27, rh: 82, windSpeed: 1},
    
    // 2014 Data
    {year: 2014, month: 1, rainfall: 0, tmax: 29.5, tmin: 19.8, tmean: 24.6, rh: 74, windSpeed: 1},
    {year: 2014, month: 2, rainfall: 0.8, tmax: 30.8, tmin: 20.7, tmean: 25.7, rh: 74, windSpeed: 1},
    {year: 2014, month: 3, rainfall: 21.6, tmax: 32.5, tmin: 22.1, tmean: 27.3, rh: 70, windSpeed: 1},
    {year: 2014, month: 4, rainfall: 22.6, tmax: 34.2, tmin: 24, tmean: 29.1, rh: 69, windSpeed: 1},
    {year: 2014, month: 5, rainfall: 107.2, tmax: 35.4, tmin: 25.2, tmean: 30.3, rh: 70, windSpeed: 1},
    {year: 2014, month: 6, rainfall: 242.9, tmax: 33, tmin: 25.6, tmean: 29.3, rh: 81, windSpeed: 1},
    {year: 2014, month: 7, rainfall: 478, tmax: 31.4, tmin: 24.8, tmean: 28.1, rh: 86, windSpeed: 1},
    {year: 2014, month: 8, rainfall: 412.1, tmax: 31.4, tmin: 24.2, tmean: 27.8, rh: 86, windSpeed: 1},
    {year: 2014, month: 9, rainfall: 727.2, tmax: 31.6, tmin: 24.2, tmean: 27.9, rh: 85, windSpeed: 1},
    {year: 2014, month: 10, rainfall: 405.3, tmax: 31.9, tmin: 23.7, tmean: 27.8, rh: 84, windSpeed: 1},
    {year: 2014, month: 11, rainfall: 94.6, tmax: 31.8, tmin: 23, tmean: 27.4, rh: 80, windSpeed: 1},
    {year: 2014, month: 12, rainfall: 154.5, tmax: 30.4, tmin: 22.9, tmean: 26.6, rh: 82, windSpeed: 1},
    
    // 2015 Data
    {year: 2015, month: 1, rainfall: 29, tmax: 29.4, tmin: 20.4, tmean: 24.9, rh: 77, windSpeed: 1},
    {year: 2015, month: 2, rainfall: 2.7, tmax: 31, tmin: 20.6, tmean: 25.8, rh: 71, windSpeed: 1},
    {year: 2015, month: 3, rainfall: 6.6, tmax: 32.2, tmin: 21.6, tmean: 26.9, rh: 64, windSpeed: 1},
    {year: 2015, month: 4, rainfall: 64.8, tmax: 34.3, tmin: 24.4, tmean: 29.3, rh: 62, windSpeed: 1},
    {year: 2015, month: 5, rainfall: 74.6, tmax: 34.6, tmin: 25.3, tmean: 29.9, rh: 67, windSpeed: 1},
    {year: 2015, month: 6, rainfall: 329.5, tmax: 34.3, tmin: 25.1, tmean: 29.7, rh: 72, windSpeed: 1},
    {year: 2015, month: 7, rainfall: 628.6, tmax: 31.8, tmin: 24.4, tmean: 28.1, rh: 80, windSpeed: 1},
    {year: 2015, month: 8, rainfall: 459.3, tmax: 32.2, tmin: 24.8, tmean: 28.5, rh: 80, windSpeed: 1},
    {year: 2015, month: 9, rainfall: 471.9, tmax: 32.6, tmin: 24.7, tmean: 28.6, rh: 81, windSpeed: 2},
    {year: 2015, month: 10, rainfall: 223.6, tmax: 32, tmin: 24.3, tmean: 28.1, rh: 78, windSpeed: 2},
    {year: 2015, month: 11, rainfall: 16.2, tmax: 33.2, tmin: 23.7, tmean: 28.5, rh: 71, windSpeed: 1},
    {year: 2015, month: 12, rainfall: 295.8, tmax: 31.2, tmin: 22.6, tmean: 26.9, rh: 74, windSpeed: 1},
    
    // 2016 Data
    {year: 2016, month: 1, rainfall: 4.4, tmax: 31.6, tmin: 22.7, tmean: 27.2, rh: 70, windSpeed: 1},
    {year: 2016, month: 2, rainfall: 8.3, tmax: 31.2, tmin: 22.2, tmean: 26.7, rh: 67, windSpeed: 1},
    {year: 2016, month: 3, rainfall: 2.8, tmax: 33.2, tmin: 23.8, tmean: 28.5, rh: 64, windSpeed: 1},
    {year: 2016, month: 4, rainfall: 43.4, tmax: 35.5, tmin: 25.1, tmean: 30.3, rh: 59, windSpeed: 1},
    {year: 2016, month: 5, rainfall: 180.2, tmax: 34.9, tmin: 25.8, tmean: 30.3, rh: 66, windSpeed: 1},
    {year: 2016, month: 6, rainfall: 175.1, tmax: 33.6, tmin: 25.5, tmean: 29.6, rh: 76, windSpeed: 1},
    {year: 2016, month: 7, rainfall: 296.1, tmax: 32.7, tmin: 24.8, tmean: 28.8, rh: 78, windSpeed: 1},
    {year: 2016, month: 8, rainfall: 780.2, tmax: 30.9, tmin: 25.7, tmean: 28.3, rh: 83, windSpeed: 1},
    {year: 2016, month: 9, rainfall: 495.3, tmax: 31.6, tmin: 25.2, tmean: 28.4, rh: 80, windSpeed: 1},
    {year: 2016, month: 10, rainfall: 305.8, tmax: 31.9, tmin: 24.9, tmean: 28.4, rh: 78, windSpeed: 1},
    {year: 2016, month: 11, rainfall: 100.1, tmax: 31.8, tmin: 23.9, tmean: 27.8, rh: 75, windSpeed: 1},
    {year: 2016, month: 12, rainfall: 126.3, tmax: 31.2, tmin: 23.8, tmean: 27.5, rh: 75, windSpeed: 1},
    
    // 2017 Data
    {year: 2017, month: 1, rainfall: 43.9, tmax: 30.3, tmin: 22.2, tmean: 26.2, rh: 73, windSpeed: 1},
    {year: 2017, month: 2, rainfall: 73.8, tmax: 30.4, tmin: 21.9, tmean: 26.1, rh: 70, windSpeed: 1},
    {year: 2017, month: 3, rainfall: 7, tmax: 32.5, tmin: 22.7, tmean: 27.6, rh: 64, windSpeed: 1},
    {year: 2017, month: 4, rainfall: 128.2, tmax: 34, tmin: 24.6, tmean: 29.3, rh: 66, windSpeed: 1},
    {year: 2017, month: 5, rainfall: 297.5, tmax: 34.4, tmin: 25.6, tmean: 30, rh: 69, windSpeed: 1},
    {year: 2017, month: 6, rainfall: 343.9, tmax: 33.8, tmin: 25.4, tmean: 29.6, rh: 75, windSpeed: 1},
    {year: 2017, month: 7, rainfall: 560.4, tmax: 32, tmin: 25.2, tmean: 28.6, rh: 79, windSpeed: 1},
    {year: 2017, month: 8, rainfall: 450.4, tmax: 32.4, tmin: 25.2, tmean: 28.8, rh: 80, windSpeed: 1},
    {year: 2017, month: 9, rainfall: 409.6, tmax: 32.3, tmin: 25.2, tmean: 28.8, rh: 79, windSpeed: 1},
    {year: 2017, month: 10, rainfall: 283, tmax: 31.3, tmin: 24.7, tmean: 28, rh: 80, windSpeed: 1},
    {year: 2017, month: 11, rainfall: 157.5, tmax: 31.8, tmin: 24.1, tmean: 27.9, rh: 78, windSpeed: 1},
    {year: 2017, month: 12, rainfall: 98.5, tmax: 30.4, tmin: 23.4, tmean: 26.9, rh: 78, windSpeed: 1},
    
    // 2018 Data
    {year: 2018, month: 1, rainfall: 85.4, tmax: 30.5, tmin: 22.8, tmean: 26.6, rh: 74, windSpeed: 1},
    {year: 2018, month: 2, rainfall: 2, tmax: 31.5, tmin: 22.7, tmean: 27.1, rh: 68, windSpeed: 1},
    {year: 2018, month: 3, rainfall: 19.7, tmax: 32.2, tmin: 23.1, tmean: 27.6, rh: 65, windSpeed: 1},
    {year: 2018, month: 4, rainfall: 114.8, tmax: 33.4, tmin: 24.2, tmean: 28.8, rh: 64, windSpeed: 1},
    {year: 2018, month: 5, rainfall: 87, tmax: 34.5, tmin: 25.2, tmean: 29.9, rh: 67, windSpeed: 1},
    {year: 2018, month: 6, rainfall: 786.8, tmax: 31.4, tmin: 24.9, tmean: 28.1, rh: 79, windSpeed: 1},
    {year: 2018, month: 7, rainfall: 768.4, tmax: 30.3, tmin: 25, tmean: 27.7, rh: 83, windSpeed: 2},
    {year: 2018, month: 8, rainfall: 718.9, tmax: 30.5, tmin: 25.3, tmean: 27.9, rh: 81, windSpeed: 2},
    {year: 2018, month: 9, rainfall: 634.3, tmax: 31.6, tmin: 24.6, tmean: 28.1, rh: 79, windSpeed: 1},
    {year: 2018, month: 10, rainfall: 181.5, tmax: 32.4, tmin: 24.2, tmean: 28.3, rh: 73, windSpeed: 1},
    {year: 2018, month: 11, rainfall: 6.5, tmax: 32.2, tmin: 23.7, tmean: 27.9, rh: 70, windSpeed: 1},
    {year: 2018, month: 12, rainfall: 166.1, tmax: 30.7, tmin: 23.2, tmean: 26.9, rh: 77, windSpeed: 1},
    
    // 2019 Data
    {year: 2019, month: 1, rainfall: 4.6, tmax: 30.6, tmin: 22.1, tmean: 26.3, rh: 70, windSpeed: 2},
    {year: 2019, month: 2, rainfall: 5.1, tmax: 31.5, tmin: 20.9, tmean: 26.2, rh: 64, windSpeed: 1},
    {year: 2019, month: 3, rainfall: 2.8, tmax: 33, tmin: 23, tmean: 28, rh: 59, windSpeed: 1},
    {year: 2019, month: 4, rainfall: 0.4, tmax: 34.8, tmin: 25.6, tmean: 30.2, rh: 58, windSpeed: 1},
    {year: 2019, month: 5, rainfall: 253.9, tmax: 33.9, tmin: 26, tmean: 30, rh: 72, windSpeed: 1},
    {year: 2019, month: 6, rainfall: 435.3, tmax: 33.9, tmin: 26.1, tmean: 30, rh: 72, windSpeed: 1},
    {year: 2019, month: 7, rainfall: 347.7, tmax: 32, tmin: 25.2, tmean: 28.6, rh: 78, windSpeed: 1},
    {year: 2019, month: 8, rainfall: 520.7, tmax: 30.4, tmin: 25.7, tmean: 28.1, rh: 82, windSpeed: 2},
    {year: 2019, month: 9, rainfall: 363.2, tmax: 30.9, tmin: 25.2, tmean: 28, rh: 80, windSpeed: 1},
    {year: 2019, month: 10, rainfall: 185.8, tmax: 32.3, tmin: 24.2, tmean: 28.3, rh: 75, windSpeed: 1},
    {year: 2019, month: 11, rainfall: 128, tmax: 31.5, tmin: 24.3, tmean: 27.9, rh: 77, windSpeed: 1},
    {year: 2019, month: 12, rainfall: 124.9, tmax: 31.7, tmin: 23.3, tmean: 27.5, rh: 73, windSpeed: 1},
    
    // 2020 Data
    {year: 2020, month: 1, rainfall: 9.4, tmax: 30.9, tmin: 22.3, tmean: 26.6, rh: 73, windSpeed: 1},
    {year: 2020, month: 2, rainfall: 64.3, tmax: 30.7, tmin: 21.9, tmean: 26.3, rh: 68, windSpeed: 1},
    {year: 2020, month: 3, rainfall: 0.8, tmax: 33.4, tmin: 23.8, tmean: 28.6, rh: 62, windSpeed: 1},
    {year: 2020, month: 4, rainfall: 40.9, tmax: 34.2, tmin: 24.8, tmean: 29.5, rh: 62, windSpeed: 1},
    {year: 2020, month: 5, rainfall: 199.1, tmax: 34.8, tmin: 26.4, tmean: 30.6, rh: 68, windSpeed: 1},
    {year: 2020, month: 6, rainfall: 212.9, tmax: 33.6, tmin: 25.5, tmean: 29.6, rh: 72, windSpeed: 1},
    {year: 2020, month: 7, rainfall: 359.6, tmax: 32.9, tmin: 25.2, tmean: 29, rh: 76, windSpeed: 1},
    {year: 2020, month: 8, rainfall: 352.9, tmax: 31.8, tmin: 25.1, tmean: 28.4, rh: 80, windSpeed: 1},
    {year: 2020, month: 9, rainfall: 319.8, tmax: 32.7, tmin: 25, tmean: 28.9, rh: 78, windSpeed: 1},
    {year: 2020, month: 10, rainfall: 429.4, tmax: 30.9, tmin: 24.8, tmean: 27.9, rh: 83, windSpeed: 1},
    {year: 2020, month: 11, rainfall: 302, tmax: 30.9, tmin: 24, tmean: 27.5, rh: 80, windSpeed: 1},
    {year: 2020, month: 12, rainfall: 186.1, tmax: 30.4, tmin: 24.1, tmean: 27.2, rh: 81, windSpeed: 1},
    
    // 2021 Data
    {year: 2021, month: 1, rainfall: 179.6, tmax: 29.5, tmin: 23, tmean: 26.3, rh: 76, windSpeed: 1},
    {year: 2021, month: 2, rainfall: 26.6, tmax: 30.7, tmin: 22.9, tmean: 26.8, rh: 73, windSpeed: 1},
    {year: 2021, month: 3, rainfall: 79.6, tmax: 32.5, tmin: 23.8, tmean: 28.2, rh: 69, windSpeed: 1},
    {year: 2021, month: 4, rainfall: 59.1, tmax: 32.9, tmin: 24.5, tmean: 28.7, rh: 66, windSpeed: 1},
    {year: 2021, month: 5, rainfall: 16.7, tmax: 35.1, tmin: 26, tmean: 30.6, rh: 64, windSpeed: 1},
    {year: 2021, month: 6, rainfall: 226.7, tmax: 32.5, tmin: 25.8, tmean: 29.2, rh: 77, windSpeed: 1},
    {year: 2021, month: 7, rainfall: 823.7, tmax: 30.8, tmin: 25.2, tmean: 28, rh: 84, windSpeed: 1},
    {year: 2021, month: 8, rainfall: 251.1, tmax: 31.7, tmin: 25.3, tmean: 28.5, rh: 81, windSpeed: 1},
    {year: 2021, month: 9, rainfall: 400.1, tmax: 31.5, tmin: 25, tmean: 28.3, rh: 82, windSpeed: 1},
    {year: 2021, month: 10, rainfall: 118.2, tmax: 31.3, tmin: 24.7, tmean: 28, rh: 81, windSpeed: 1},
    {year: 2021, month: 11, rainfall: 54.9, tmax: 32.1, tmin: 24.6, tmean: 28.4, rh: 75, windSpeed: 1},
    {year: 2021, month: 12, rainfall: 98.6, tmax: 30.4, tmin: 22.7, tmean: 26.6, rh: 73, windSpeed: 1},
    
    // 2022 Data
    {year: 2022, month: 1, rainfall: 52.3, tmax: 30.6, tmin: 22.4, tmean: 26.5, rh: 75, windSpeed: 1},
    {year: 2022, month: 2, rainfall: 34.1, tmax: 31.2, tmin: 22.8, tmean: 27.0, rh: 70, windSpeed: 1},
    {year: 2022, month: 3, rainfall: 48.9, tmax: 32.6, tmin: 23.6, tmean: 28.1, rh: 68, windSpeed: 1},
    {year: 2022, month: 4, rainfall: 97.4, tmax: 34.1, tmin: 24.8, tmean: 29.5, rh: 65, windSpeed: 1},
    {year: 2022, month: 5, rainfall: 189.6, tmax: 35.0, tmin: 26.0, tmean: 30.5, rh: 69, windSpeed: 1},
    {year: 2022, month: 6, rainfall: 362.8, tmax: 33.7, tmin: 25.8, tmean: 29.7, rh: 76, windSpeed: 1},
    {year: 2022, month: 7, rainfall: 501.3, tmax: 32.4, tmin: 25.1, tmean: 28.8, rh: 80, windSpeed: 2},
    {year: 2022, month: 8, rainfall: 799.7, tmax: 30.9, tmin: 25.3, tmean: 28.1, rh: 83, windSpeed: 2},
    {year: 2022, month: 9, rainfall: 473.2, tmax: 31.5, tmin: 25.0, tmean: 28.3, rh: 81, windSpeed: 1},
    {year: 2022, month: 10, rainfall: 356.9, tmax: 31.2, tmin: 24.3, tmean: 27.8, rh: 78, windSpeed: 1},
    {year: 2022, month: 11, rainfall: 212.6, tmax: 31.1, tmin: 23.6, tmean: 27.3, rh: 76, windSpeed: 1},
    {year: 2022, month: 12, rainfall: 134.5, tmax: 30.7, tmin: 22.9, tmean: 26.8, rh: 77, windSpeed: 1},
    
    // 2023 Data
    {year: 2023, month: 1, rainfall: 159.3, tmax: 29.9, tmin: 22.8, tmean: 26.3, rh: 74, windSpeed: 1},
    {year: 2023, month: 2, rainfall: 9.7, tmax: 31.3, tmin: 22.7, tmean: 27, rh: 69, windSpeed: 1},
    {year: 2023, month: 3, rainfall: 5.6, tmax: 32, tmin: 22.1, tmean: 27.1, rh: 63, windSpeed: 1},
    {year: 2023, month: 4, rainfall: 70, tmax: 33.2, tmin: 24.9, tmean: 29.1, rh: 67, windSpeed: 1},
    {year: 2023, month: 5, rainfall: 169.6, tmax: 33.8, tmin: 26.1, tmean: 30, rh: 71, windSpeed: 1},
    {year: 2023, month: 6, rainfall: 418.5, tmax: 32.6, tmin: 25.6, tmean: 29.1, rh: 79, windSpeed: 1},
    {year: 2023, month: 7, rainfall: 845.5, tmax: 32, tmin: 25.2, tmean: 28.6, rh: 82, windSpeed: 1},
    {year: 2023, month: 8, rainfall: 548.9, tmax: 31.6, tmin: 26.3, tmean: 28.9, rh: 80, windSpeed: 1},
    {year: 2023, month: 9, rainfall: 584.5, tmax: 31.6, tmin: 25.2, tmean: 28.4, rh: 83, windSpeed: 1},
    {year: 2023, month: 10, rainfall: 258.5, tmax: 31.2, tmin: 24.6, tmean: 27.9, rh: 81, windSpeed: 1},
    {year: 2023, month: 11, rainfall: 63.8, tmax: 31.6, tmin: 24.1, tmean: 27.9, rh: 77, windSpeed: 1},
    {year: 2023, month: 12, rainfall: 53.3, tmax: 31.1, tmin: 24.1, tmean: 27.6, rh: 78, windSpeed: 1}
];

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];

let historicalChart = null;

document.addEventListener('DOMContentLoaded', function() {
    const yearSelector = document.getElementById('year-selector');
    
    if (yearSelector) {
        yearSelector.addEventListener('change', function() {
            const selectedYear = parseInt(this.value);
            if (selectedYear) {
                displayHistoricalData(selectedYear);
            } else {
                hideHistoricalData();
            }
        });
    }
});

function displayHistoricalData(year) {
    // Filter data for selected year
    const yearData = historicalData.filter(d => d.year === year);
    
    if (yearData.length === 0) {
        console.error('No data found for year:', year);
        return;
    }
    
    // Show display area, hide empty state
    document.getElementById('historical-data-display').style.display = 'block';
    document.getElementById('historical-empty-state').style.display = 'none';
    document.getElementById('selected-year').textContent = year;
    
    // Populate table
    const tableBody = document.getElementById('historical-data-table');
    tableBody.innerHTML = '';
    
    yearData.forEach(data => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${monthNames[data.month - 1]}</strong></td>
            <td>${data.rainfall.toFixed(1)}</td>
            <td>${data.tmean.toFixed(1)}</td>
            <td>${data.tmax.toFixed(1)}</td>
            <td>${data.tmin.toFixed(1)}</td>
            <td>${data.rh}</td>
            <td>${data.windSpeed}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // Calculate and display summary statistics
    const totalRainfall = yearData.reduce((sum, d) => sum + d.rainfall, 0);
    const avgTemp = yearData.reduce((sum, d) => sum + d.tmean, 0) / yearData.length;
    const avgHumidity = yearData.reduce((sum, d) => sum + d.rh, 0) / yearData.length;
    
    document.getElementById('annual-rainfall').textContent = totalRainfall.toFixed(1);
    document.getElementById('avg-temperature').textContent = avgTemp.toFixed(1);
    document.getElementById('avg-humidity').textContent = avgHumidity.toFixed(1);
    
    // Create or update chart
    createHistoricalChart(yearData);
}

function hideHistoricalData() {
    document.getElementById('historical-data-display').style.display = 'none';
    document.getElementById('historical-empty-state').style.display = 'block';
}

function createHistoricalChart(yearData) {
    const ctx = document.getElementById('historical-chart');
    if (!ctx) return;
    
    // Destroy existing chart
    if (historicalChart) {
        historicalChart.destroy();
    }
    
    // Prepare data
    const labels = yearData.map(d => monthNames[d.month - 1]);
    const rainfallData = yearData.map(d => d.rainfall);
    const tempData = yearData.map(d => d.tmean);
    const humidityData = yearData.map(d => d.rh);
    
    // Create new chart
    historicalChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Rainfall (mm)',
                    data: rainfallData,
                    borderColor: 'rgb(13, 110, 253)',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    yAxisID: 'y',
                    tension: 0.4
                },
                {
                    label: 'Temperature (°C)',
                    data: tempData,
                    borderColor: 'rgb(255, 193, 7)',
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    yAxisID: 'y1',
                    tension: 0.4
                },
                {
                    label: 'Humidity (%)',
                    data: humidityData,
                    borderColor: 'rgb(23, 162, 184)',
                    backgroundColor: 'rgba(23, 162, 184, 0.1)',
                    yAxisID: 'y2',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Monthly Weather Parameters'
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Rainfall (mm)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Temperature (°C)'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                },
                y2: {
                    type: 'linear',
                    display: false,
                    position: 'right',
                    min: 0,
                    max: 100
                }
            }
        }
    });
}
