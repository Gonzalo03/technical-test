#!/bin/bash

# Script para ejecutar todas las pruebas (Backend + Frontend)
# Autor: Sistema de Gestión
# Fecha: 2025

echo "=========================================="
echo "  🧪 Ejecutando Pruebas del Proyecto"
echo "=========================================="
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Contadores
BACKEND_PASSED=0
FRONTEND_PASSED=0
TOTAL_ERRORS=0

# Función para mostrar resultados
show_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ $2 - EXITOSO${NC}"
        return 0
    else
        echo -e "${RED}✗ $2 - FALLÓ${NC}"
        TOTAL_ERRORS=$((TOTAL_ERRORS + 1))
        return 1
    fi
}

# ==========================================
# PRUEBAS DEL BACKEND
# ==========================================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  📦 Ejecutando Pruebas del Backend${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

cd backend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠ Instalando dependencias del backend...${NC}"
    npm install
fi

echo "Ejecutando pruebas con Jest..."
npm test 2>&1 | tee /tmp/backend-test-output.txt
BACKEND_EXIT=$?

# Extraer resultados
BACKEND_TESTS=$(grep "Tests:" /tmp/backend-test-output.txt | grep -o "[0-9]* passed" | grep -o "[0-9]*" | head -1)
BACKEND_SUITES=$(grep "Test Suites:" /tmp/backend-test-output.txt | grep -o "[0-9]* passed" | grep -o "[0-9]*" | head -1)

# Extraer cobertura general (columna % Stmts)
BACKEND_COVERAGE=$(grep "All files" /tmp/backend-test-output.txt | awk '{for(i=1;i<=NF;i++) if($i~/^[0-9]+\.[0-9]+$/) {print $i; exit}}')

cd ..

echo ""
show_result $BACKEND_EXIT "Backend Tests"
if [ $BACKEND_EXIT -eq 0 ]; then
    BACKEND_PASSED=1
    echo -e "${GREEN}   → $BACKEND_TESTS pruebas pasaron${NC}"
    echo -e "${GREEN}   → $BACKEND_SUITES test suites pasaron${NC}"
    echo -e "${YELLOW}   → Cobertura de código: $BACKEND_COVERAGE%${NC}"
fi

echo ""

# ==========================================
# PRUEBAS DEL FRONTEND
# ==========================================
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🎨 Ejecutando Pruebas del Frontend${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

cd frontend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠ Instalando dependencias del frontend...${NC}"
    npm install
fi

echo "Ejecutando pruebas con Vitest..."
npm test -- --run 2>&1 | tee /tmp/frontend-test-output.txt
FRONTEND_EXIT=$?

# Extraer resultados
FRONTEND_TESTS=$(grep "Tests" /tmp/frontend-test-output.txt | grep -o "[0-9]* passed" | grep -o "[0-9]*" | tail -1)
FRONTEND_SUITES=$(grep "Test Files" /tmp/frontend-test-output.txt | grep -o "[0-9]* passed" | grep -o "[0-9]*" | head -1)

# Extraer cobertura general (columna % Stmts)
FRONTEND_COVERAGE=$(grep "All files" /tmp/frontend-test-output.txt | awk '{for(i=1;i<=NF;i++) if($i~/^[0-9]+\.[0-9]+$/) {print $i; exit}}')

cd ..

echo ""
show_result $FRONTEND_EXIT "Frontend Tests"
if [ $FRONTEND_EXIT -eq 0 ]; then
    FRONTEND_PASSED=1
    echo -e "${GREEN}   → $FRONTEND_TESTS pruebas pasaron${NC}"
    echo -e "${GREEN}   → $FRONTEND_SUITES test suites pasaron${NC}"
    echo -e "${YELLOW}   → Cobertura de código: $FRONTEND_COVERAGE%${NC}"
fi

echo ""

# ==========================================
# RESUMEN FINAL
# ==========================================
echo ""
echo -e "${BLUE}=========================================="
echo -e "  📊 Resumen de Pruebas"
echo -e "==========================================${NC}"
echo ""

if [ $BACKEND_PASSED -eq 1 ]; then
    echo -e "${GREEN}✓ Backend:  EXITOSO ($BACKEND_TESTS tests)${NC}"
else
    echo -e "${RED}✗ Backend:  FALLÓ${NC}"
fi

if [ $FRONTEND_PASSED -eq 1 ]; then
    echo -e "${GREEN}✓ Frontend: EXITOSO ($FRONTEND_TESTS tests)${NC}"
else
    echo -e "${RED}✗ Frontend: FALLÓ${NC}"
fi

echo ""

# Calcular cobertura total
if [ ! -z "$BACKEND_COVERAGE" ] && [ ! -z "$FRONTEND_COVERAGE" ]; then
    TOTAL_COVERAGE=$(echo "scale=2; ($BACKEND_COVERAGE + $FRONTEND_COVERAGE) / 2" | bc)
    echo ""
    echo -e "${BLUE}📈 Cobertura Total Promedio: ${YELLOW}$TOTAL_COVERAGE%${NC}"
fi

echo ""

# Resultado final
if [ $TOTAL_ERRORS -eq 0 ]; then
    echo -e "${GREEN}=========================================="
    echo -e "  🎉 ¡TODAS LAS PRUEBAS PASARON!"
    echo -e "==========================================${NC}"
    echo ""
    echo -e "${BLUE}💡 Tip: Los reportes detallados de cobertura están en:"
    echo -e "   • backend/coverage/"
    echo -e "   • frontend/coverage/${NC}"
    echo ""
    exit 0
else
    echo -e "${RED}=========================================="
    echo -e "  ❌ ALGUNAS PRUEBAS FALLARON"
    echo -e "  Total de errores: $TOTAL_ERRORS"
    echo -e "==========================================${NC}"
    echo ""
    exit 1
fi
