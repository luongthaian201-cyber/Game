; Gói vá nhỏ: chỉ thay resources\app.asar của bản đã cài (cùng phiên bản Electron), không cần cài lại cả bộ
Unicode true
!include MUI2.nsh
!define TEN "Thủ thành khe núi"
!define EXE "Thu thanh khe nui.exe"
!define KHOA "Software\Microsoft\Windows\CurrentVersion\Uninstall\ThuThanhKheNui"
Name "${TEN} - gói vá ${VERSION}"
OutFile "dist\Goi-va-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\ThuThanhKheNui"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "${ICON}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_LANGUAGE "Vietnamese"

Section
  IfFileExists "$INSTDIR\${EXE}" co
    MessageBox MB_OK|MB_ICONSTOP "Chưa thấy game trên máy này. Hãy cài bản 1.5.0 trước rồi chạy lại gói vá." /SD IDOK
    Abort
  co:
  ; Chép bản mới ra file tạm trước, rồi mới đổi tên, để không bao giờ mất bản cũ giữa chừng
  SetOutPath "$INSTDIR\resources"
  File "/oname=app.asar.moi" "dist\win-unpacked\resources\app.asar"
  thu:
  ClearErrors
  Delete "$INSTDIR\resources\app.asar"
  IfErrors 0 xong
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Game đang mở. Hãy đóng game rồi bấm Thử lại (Retry)." /SD IDCANCEL IDRETRY thu
  Delete "$INSTDIR\resources\app.asar.moi"
  Abort
  xong:
  Rename "$INSTDIR\resources\app.asar.moi" "$INSTDIR\resources\app.asar"
  WriteRegStr HKCU "${KHOA}" "DisplayVersion" "${VERSION}"
SectionEnd
