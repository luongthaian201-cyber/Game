; Bộ cài cho Windows (chỉ cài cho người dùng hiện tại, không cần quyền quản trị)
Unicode true
!include MUI2.nsh
!include x64.nsh
!define TEN "Thủ thành khe núi"
!define EXE "Thu thanh khe nui.exe"
!define KHOA "Software\Microsoft\Windows\CurrentVersion\Uninstall\ThuThanhKheNui"

Name "${TEN}"
OutFile "dist\Cai-dat-Thu-thanh-khe-nui-${VERSION}.exe"
; Thư mục cố định, người chơi không đổi được: khi gỡ cài đặt sẽ xóa nguyên thư mục này
InstallDir "$LOCALAPPDATA\Programs\ThuThanhKheNui"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"

; Game đang mở thì Windows không cho xóa file exe: nhắc đóng game rồi thử lại
!macro DOI_DONG_GAME
  thu:
  ClearErrors
  Delete "$INSTDIR\${EXE}"
  IfErrors 0 xong
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Game đang mở. Hãy đóng game rồi bấm Thử lại (Retry)." /SD IDCANCEL IDRETRY thu
  Abort
  xong:
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "Game cần Windows 64-bit." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section
  !insertmacro DOI_DONG_GAME
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*"
  WriteUninstaller "$INSTDIR\Go-cai-dat.exe"
  CreateShortcut "$DESKTOP\${TEN}.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\${TEN}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${KHOA}" "DisplayName" "${TEN}"
  WriteRegStr HKCU "${KHOA}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KHOA}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${KHOA}" "UninstallString" '"$INSTDIR\Go-cai-dat.exe"'
  WriteRegDWORD HKCU "${KHOA}" "NoModify" 1
  WriteRegDWORD HKCU "${KHOA}" "NoRepair" 1
SectionEnd

; Ván lưu nằm ở %APPDATA%, không bị xóa khi gỡ hoặc cài bản mới
Section "Uninstall"
  !insertmacro DOI_DONG_GAME
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\${TEN}.lnk"
  Delete "$SMPROGRAMS\${TEN}.lnk"
  DeleteRegKey HKCU "${KHOA}"
SectionEnd
