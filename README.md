# 바람상점

## 소개

바람상점은 교육용 쇼핑몰입니다. 상품 목록을 보고, 상품을 검색하고, 장바구니를 사용할 수 있습니다. 실제 결제 기능과 개인정보 저장 기능은 없습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개, 실행 방법, 테스트 및 배포 정보를 안내합니다. |
| `.env.example` | 환경 변수 예시를 보여 줍니다. |
| `.gitignore` | Git에 포함하지 않을 파일과 폴더를 지정합니다. |
| `app.js` | 상품과 장바구니를 화면에 표시하고 화면 동작을 처리합니다. |
| `cart.js` | 장바구니 항목, 수량, 가격 계산을 처리합니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담고 있습니다. |
| `products.json` | 상품 정보를 담고 있습니다. |
| `search.js` | 상품 검색 기능을 처리합니다. |
| `storage.js` | 브라우저에 장바구니를 저장하고 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 지정합니다. |
| `.github/copilot-instructions.md` | Copilot을 위한 프로젝트 작업 지침입니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트하고, `main`에 push되면 GitHub Pages에 배포합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 내용을 기록합니다. |
| `docs/장애보고서_v2.md` | v2 수량 변경 문제와 조치 내용을 기록합니다. |
| `images/mug_photo.jpg` | 머그컵 상품 이미지입니다. |
| `images/note_photo.jpg` | 노트 상품 이미지입니다. |
| `images/pouch_photo.jpg` | 파우치 상품 이미지입니다. |
| `tests/cart.test.mjs` | 장바구니 동작과 가격 계산을 검사합니다. |
| `tests/search.test.mjs` | 상품 검색을 검사합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 검사합니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 브라우저에서 엽니다.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요.

## 테스트

PowerShell에서 아래 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 실행이 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

테스트는 총 20개입니다.

## 배포

배포 주소: [https://hyeminee1.github.io/shop/](https://hyeminee1.github.io/shop/)

Azure Static Web Apps 설정은 확인 필요합니다. 현재 `.github/workflows`에는 Azure 배포 파일이 없고, 확인되는 `ci.yml`은 GitHub Pages에 저장소 루트(`.`)를 배포합니다. Azure 배포 파일이 없어 아래 값은 모두 확인 필요합니다.

- `app_location`: 확인 필요
- `output_location`: 확인 필요
- `skip_app_build`: 확인 필요

## 장애 사례

[docs/장애보고서_v2.md](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 화면에 표시되는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 가격을 다시 계산해야 합니다.
