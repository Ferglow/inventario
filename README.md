# Sistema de Inventario Básico

Proyecto con **Spring Boot + MySQL/MariaDB** que implementa un sistema de inventario.
Incluye **API REST** e **interfaz web** (HTML/CSS/JS) que la consume.

## Tecnologías
- Java 21 + Spring Boot 3.5
- Spring Data JPA (Hibernate)
- MySQL 8 / MariaDB
- Frontend: HTML, CSS y JavaScript (Fetch API)

## Estructura
```
src/main/java/com/example/inventario/
├── InventarioApplication.java    # Punto de entrada
├── model/Producto.java          # Entidad JPA (nombre, descripción, precio, stock)
├── repository/ProductoRepository.java
├── service/ProductoService.java # Lógica + ajuste de stock (entradas/salidas)
└── controller/ProductoController.java  # API REST /api/productos

src/main/resources/
├── application.properties        # Configuración de MySQL
└── static/                      # Interfaz web (index.html, app.js, styles.css)
```

## Requisitos
- Java 21+, Maven, MySQL/MariaDB en `localhost:3306`
- Base de datos `inventario`

## Configuración de la base de datos
Editar `src/main/resources/application.properties`:
```properties
spring.datasource.username=agenda
spring.datasource.password=TU_PASSWORD
```

## Ejecutar
```bash
mvn spring-boot:run
```
Abrir: http://localhost:8081

## API REST
| Método | Endpoint                      | Descripción              |
|--------|-------------------------------|--------------------------|
| GET    | `/api/productos`              | Listar (`?nombre=`)      |
| GET    | `/api/productos/{id}`         | Obtener uno              |
| POST   | `/api/productos`              | Crear                    |
| PUT    | `/api/productos/{id}`         | Actualizar               |
| DELETE | `/api/productos/{id}`         | Eliminar                 |
| POST   | `/api/productos/{id}/entrada?cantidad=`  | Entrada de stock |
| POST   | `/api/productos/{id}/salida?cantidad=`   | Salida de stock  |
