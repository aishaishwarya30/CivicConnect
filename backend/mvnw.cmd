@REM ----------------------------------------------------------------------------
@REM Maven Wrapper startup batch script, version 3.3.2
@REM ----------------------------------------------------------------------------
@echo off
setlocal

set "MVNW_REPOURL="
set "MVNW_VERBOSE=false"

set "BASE_DIR=%~dp0"
set "WRAPPER_JAR=%BASE_DIR%.mvn\wrapper\maven-wrapper.jar"
set "WRAPPER_PROPERTIES=%BASE_DIR%.mvn\wrapper\maven-wrapper.properties"
set "BASE_DIR_NO_SLASH=%BASE_DIR:~0,-1%"

if not exist "%WRAPPER_PROPERTIES%" (
  echo Missing Maven wrapper properties: "%WRAPPER_PROPERTIES%"
  exit /b 1
)

if not exist "%WRAPPER_JAR%" (
  echo Missing Maven wrapper jar: "%WRAPPER_JAR%"
  echo Download it by running: powershell -NoProfile -ExecutionPolicy Bypass -File "%BASE_DIR%scripts\download-maven-wrapper.ps1"
  exit /b 1
)

set "JAVA_EXE=java.exe"

if defined JAVA_HOME (
  if exist "%JAVA_HOME%\bin\java.exe" (
    set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
  )
)

"%JAVA_EXE%" -classpath "%WRAPPER_JAR%" "-Dmaven.multiModuleProjectDirectory=%BASE_DIR_NO_SLASH%" org.apache.maven.wrapper.MavenWrapperMain %*

endlocal

