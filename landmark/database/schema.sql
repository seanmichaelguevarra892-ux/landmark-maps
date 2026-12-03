-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               10.4.32-MariaDB - mariadb.org binary distribution
-- Server OS:                    Win64
-- HeidiSQL Version:             12.22.0.7382
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table landmark_db2.barangays
CREATE TABLE IF NOT EXISTS `barangays` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table landmark_db2.barangays: ~9 rows (approximately)
INSERT INTO `barangays` (`id`, `name`, `description`) VALUES
	(1, 'Asdum', ''),
	(2, 'Cabanbanan', ''),
	(3, 'Calabagas', ''),
	(4, 'Fabrica', ''),
	(5, 'Iraya Sur', ''),
	(6, 'Man-Ogob', ''),
	(7, 'Poblacion District I', ''),
	(8, 'Poblacion District II', ''),
	(9, 'San Jose', '');

-- Dumping structure for table landmark_db2.spot_images
CREATE TABLE IF NOT EXISTS `spot_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `spot_id` int(11) NOT NULL,
  `image_path` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `spot_id` (`spot_id`),
  CONSTRAINT `spot_images_ibfk_1` FOREIGN KEY (`spot_id`) REFERENCES `tourist_spots` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table landmark_db2.spot_images: ~0 rows (approximately)

-- Dumping structure for table landmark_db2.tourist_spots
CREATE TABLE IF NOT EXISTS `tourist_spots` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `barangay` varchar(150) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table landmark_db2.tourist_spots: ~14 rows (approximately)
INSERT INTO `tourist_spots` (`id`, `name`, `description`, `category`, `barangay`, `latitude`, `longitude`, `image`, `created_at`) VALUES
	(2, 'Asdum, San Vicente, Camarines Norte', 'A rural area with a grassy dirt path lined with coconut palms and dense greenery. Street View imagery was captured in June 2023.', 'Village', 'Asdum', 14.0980407, 122.8486650, '/images/asdum.jpg', '2026-11-17 12:41:29'),
	(5, 'Cabanbanan, San vicente, Camarines Norte', 'Cabanbanan Road', 'Road', 'Cabanbanan', 14.1181715, 122.8847214, '/images/cabanbanan.jpg', '2026-11-25 14:16:53'),
	(7, 'Calabagas, San Vicente, Camarines Norte', 'Unnamed Road, San Lorenzo Ruiz, Camarines Norte', 'Road', 'Calabagas', 14.1168927, 122.8664962, '/images/calabagas.jpg', '2026-11-25 14:32:22'),
	(9, 'Fabrica, San Vicente, Camarines Norte', 'B.U. Olis Elementary School', 'School', 'Fabrica', 14.0737516, 122.8526823, '/images/fabrica.jpg', '2026-11-25 14:41:43'),
	(10, 'Iraya Sur, San Vicente,Camarines Norte', 'Nacali Falls', 'Falls', 'Iraya Sur', 14.0624000, 122.8541000, '/images/nacalifalls.jpg', '2026-11-25 14:47:38'),
	(11, 'Man-Ogob, San Vicente, Camarines Norte', 'Hernandes Farm', 'Farm', 'Man-Ogob', 14.0988919, 122.8826441, '/images/man-ogob.jpg', '2026-11-25 14:52:30'),
	(12, 'Poblacion District I, San Vicente, Camarines Norte', 'Iglesia Ni Cristo', 'Church Of Christ', 'Poblacion District I', 14.1052629, 122.8736460, '/images/poblacion district I.jpg', '2026-11-25 14:59:28'),
	(13, 'Poblacion District II, San Vicente, Camarines Norte', 'Kanto Bites', 'Food Store', 'Poblacion District II', 14.1084209, 122.8710414, '/images/poblacion district II.jpg', '2026-11-25 15:03:36'),
	(14, 'San Jose, San Vicente, Camarines Norte', 'Mananap Resort', 'Resort', 'San Jose', 14.0666422, 122.8571479, '/images/san jose.jpg', '2026-11-25 15:20:54'),
	(15, 'San Vicente, Camarines Norte', 'St. Vincent Ferrer Parish Church - Poblacion District II, San Vicente, Camarines Norte (Diocese of Daet)', 'Chruch', 'Poblacion District II', 14.1065190, 122.8728615, '/images/st vicente parish church.jpg', '2026-11-25 15:41:29'),
	(16, 'San Jose, San Vicente, Camarines Norte', 'El Tugawe De Mananap Resort', 'Resort', 'San Jose', 14.0631937, 122.8535903, '/images/el tugawe de mananap resort.jpg', '2026-11-25 15:57:00'),
	(17, 'San Jose, San Vicente, Camarines Norte', 'Anahaw Resort', 'Resort', 'San Jose', 14.0706588, 122.8690140, '/images/anahaw resort.jpg', '2026-11-25 16:06:12'),
	(18, 'Man-Ogob, San Vicente, Camarines Norte', 'Sanvi Private Resort', 'Resort', 'Man-Ogob', 14.1079162, 122.8936250, '/images/sanvi private resort.jpg', '2026-11-25 16:12:55'),
	(19, 'Man-Ogob, San Vicente, Camarines Norte.', 'BH Private Resort', 'Resort', 'Man-Ogob', 14.1042994, 122.8835781, '/images/bh private resort,jpg', '2026-11-25 16:18:38');

-- Dumping structure for table landmark_db2.users
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table landmark_db2.users: ~0 rows (approximately)

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
