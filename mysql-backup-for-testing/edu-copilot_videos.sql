-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: edu-copilot
-- ------------------------------------------------------
-- Server version	9.4.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `videos`
--

DROP TABLE IF EXISTS `videos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `videos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text,
  `filename` varchar(255) NOT NULL,
  `originalname` varchar(255) DEFAULT NULL,
  `is_demo` tinyint(1) DEFAULT '0',
  `size` int DEFAULT NULL,
  `course_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `thumbnail` varchar(255) DEFAULT NULL,
  `thumbnail_originalname` varchar(255) DEFAULT NULL,
  `likes` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `course_id` (`course_id`),
  CONSTRAINT `videos_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `videos`
--

LOCK TABLES `videos` WRITE;
/*!40000 ALTER TABLE `videos` DISABLE KEYS */;
INSERT INTO `videos` VALUES (1,'اي عنوان','اي وصف','1758592884748-779192872.mp4','Wael Kfoury Qarabe Laya وائل كفورى - قرب ليى - Rotana (480p, h264, youtube).mp4',NULL,17072761,1,'2025-09-23 02:01:24',NULL,NULL,0),(2,'اي عنوان 2','اي وصف 3','1758592915058-746224643.mp4','Wael Kfoury Qarabe Laya وائل كفورى - قرب ليى - Rotana (480p, h264, youtube).mp4',NULL,17072761,1,'2025-09-23 02:01:55',NULL,NULL,0),(3,'nndawdasd','4535435fffds','1759862153213-844818765.mp4','Desktop 2025.09.30 - 13.28.49.01.mp4',NULL,19649004,3,'2025-10-07 18:35:53',NULL,NULL,1),(4,'123','123','1759863578956-152749857.mp4','Desktop 2025.09.30 - 13.28.49.01.mp4',NULL,19649004,3,'2025-10-07 18:59:39',NULL,NULL,1),(5,'123','123','1759864603372-562432677.mp4','Desktop 2025.09.30 - 13.28.49.01.mp4',NULL,19649004,3,'2025-10-07 19:16:43','1759864603426-409233443.png','1help.png',2),(6,'vid title ','vid desc','1759876870856-669313704.mp4','Desktop 2025.09.30 - 13.28.49.01.mp4',NULL,19649004,5,'2025-10-07 22:41:10','1759876870943-787182172.png','Screenshot (13).png',0);
/*!40000 ALTER TABLE `videos` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-30  9:22:25
