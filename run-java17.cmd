@echo off
setlocal

set "SCRIPT_DIR=%~dp0"

if exist "%SCRIPT_DIR%.java-home" (
    set /p JAVA_HOME=<"%SCRIPT_DIR%.java-home"
    call :use_java_home
    if defined JAVA_OK goto run_maven
)

call :use_java_home
if defined JAVA_OK goto run_maven

for /d %%D in ("%SCRIPT_DIR%.tools\jdk17\*") do (
    if exist "%%~fD\bin\java.exe" (
        set "JAVA_HOME=%%~fD"
        call :use_java_home
        if defined JAVA_OK goto run_maven
    )
)

for /d %%D in (
    "C:\Program Files\Eclipse Adoptium\jdk-17*"
    "C:\Program Files\Java\jdk-17*"
    "C:\Program Files\Microsoft\jdk-17*"
) do (
    if exist "%%~fD\bin\java.exe" (
        set "JAVA_HOME=%%~fD"
        call :use_java_home
        if defined JAVA_OK goto run_maven
    )
)

echo [ERROR] JDK 17 not found.
echo Install JDK 17 and try again.
echo Suggested command:
echo winget install -e --id EclipseAdoptium.Temurin.17.JDK
exit /b 1

:run_maven
echo Using JAVA_HOME=%JAVA_HOME%
call "%SCRIPT_DIR%mvnw.cmd" spring-boot:run
exit /b %errorlevel%

:use_java_home
set "JAVA_OK="
if not defined JAVA_HOME goto :eof
if not exist "%JAVA_HOME%\bin\java.exe" goto :eof
set "PATH=%JAVA_HOME%\bin;%PATH%"
set "JAVA_OK=1"
goto :eof
