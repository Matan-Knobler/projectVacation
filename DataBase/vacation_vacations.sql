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
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(45) NOT NULL,
  `description` varchar(1000) NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `price` int NOT NULL,
  `image` varchar(1000) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (48,'China','Walk the Great Wall, get lost in the old lanes of Beijing and see the Forbidden City. Twelve nights leave time for more than one city.','2027-04-12','2027-04-24',2190,'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=80'),(49,'Greece','White villages, blue sea and long dinners. December is quiet and cool: a week for walking and eating well, not for the beach.','2026-12-08','2026-12-15',890,'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80'),(50,'Budapest','Hot thermal baths in the winter cold, grand old cafes and the Danube lit up at night. Small enough for a long weekend.','2027-01-14','2027-01-18',540,'https://images.unsplash.com/photo-1616432902940-b7a1acbc60b3?auto=format&fit=crop&w=1200&q=80'),(51,'Italy','Nine nights of old towns, art and very good food. May is warm, and the summer crowds are not there yet.','2027-05-03','2027-05-12',1650,'https://images.unsplash.com/photo-1612698093158-e07ac200d44e?auto=format&fit=crop&w=1200&q=80'),(52,'France','Paris before Christmas: lights along the boulevards, big museums for the cold hours and a warm bakery on every corner.','2026-12-10','2026-12-17',1240,'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80'),(53,'Tokyo','Usually the time of the cherry blossom. Temples in Asakusa, neon in Shibuya, and eleven nights to see how they fit in one city.','2027-03-27','2027-04-07',2890,'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'),(54,'Egypt','The pyramids of Giza, the temples of Luxor and mild days in the middle of winter. A full week for five thousand years of history.','2027-02-05','2027-02-12',980,'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=80'),(55,'Dubai','Warm, dry days in December. See the city from the Burj Khalifa, bargain in the markets by the Creek and spend an evening in the desert.','2026-12-20','2026-12-27',1390,'https://images.unsplash.com/photo-1546412414-8035e1776c9a?auto=format&fit=crop&w=1200&q=80'),(56,'New York','Eight nights for Central Park, the museums and a walk across the Brooklyn Bridge. In June the evenings are long and warm.','2027-06-10','2027-06-18',2150,'https://images.unsplash.com/photo-1496588152823-86ff7695e68f?auto=format&fit=crop&w=1200&q=80'),(57,'Rome','The Colosseum, the Pantheon and a gelato on the way back. In September the worst of the summer heat is over.','2027-09-15','2027-09-21',1120,'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80'),(58,'Denmark','Copenhagen by bike, a swim in the harbour and daylight until late in the evening. A cool answer to July at home.','2027-07-01','2027-07-08',1480,'https://images.unsplash.com/photo-1613412304332-4225ac342ca5?auto=format&fit=crop&w=1200&q=80'),(59,'London','Four nights of free museums, markets and theatre. February is grey, so bring a raincoat and book a good show.','2027-02-18','2027-02-22',870,'https://images.unsplash.com/photo-1486299267070-83823f5448dd?auto=format&fit=crop&w=1200&q=80');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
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
