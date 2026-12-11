-- MySQL dump 10.13  Distrib 8.0.34, for Win64 (x86_64)
--
-- Host: localhost    Database: vacation
-- ------------------------------------------------------
-- Server version	8.0.34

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
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `firstName` varchar(45) NOT NULL,
  `lastName` varchar(45) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `level` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
-- Demo accounts: demo@vacations.dev / demo1234 and admin@vacations.dev / admin1234.
-- The other users only exist so the sample vacations have followers.
INSERT INTO `users` VALUES (1,'Demo','Traveler','demo@vacations.dev','$2b$10$KlHRLyvsLNNI4BQOq1MJ/O/5wKUwc2mtFFGXX9ym1Au80TatuTyJ.',0),(2,'Demo','Admin','admin@vacations.dev','$2b$10$zTUZvUbB5vRNQc6PvCbx/.VoXkZpuxWq6A3gfieFRxMWWCe8MWK26',1),(3,'Maya','Levi','maya@example.com','$2b$10$naGgXd0.iUx5RsG4cBKN.e.0jqV2vfx8iHqkUDCM4ygwIZ6eNHh96',0),(4,'Omer','Katz','omer@example.com','$2b$10$sJeWzXTvd46igMC2QVdh5.5SplzyKpTKzOkowbWAWSmMrdSmIpsda',0),(5,'Yael','Mizrahi','yael@example.com','$2b$10$6Z/AfWu9k9keu1rYKblDt.xeLM/CBAdJS8ZiaYOmQGTBFRJyfmx7G',0),(6,'Daniel','Ben David','daniel@example.com','$2b$10$inKLCEapUIOlCzekNVOXo.9vRQCra4.MrrMOicSfZrUORUPfvbFs.',0),(7,'Noa','Friedman','noa@example.com','$2b$10$GtwN0qvU6O4en2a7z/e5v.HlvlkwA/VlP4m/q/2IR5m84OnZX9keC',0),(8,'Itay','Shapira','itay@example.com','$2b$10$EDx5j/Gl.YNzXQUcbIRR/uw9O/PLxIlI8NgGMwD29vCJ64XCc4unW',0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2023-08-01 13:02:39
