# 바람상점

## 소개

바람상점은 교육용 쇼핑몰입니다. 상품 목록과 검색, 장바구니, 찜하기를 사용할 수 있습니다. 회원가입과 로그인은 Supabase Auth를 사용하며, 로그인 회원의 장바구니와 찜 목록은 Supabase에 저장합니다. 비회원 데이터는 브라우저 `localStorage`에 저장합니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개, 실행 방법, 테스트 및 배포 정보를 안내합니다. |
| `.env.example` | 환경 변수 예시를 보여 줍니다. |
| `.gitignore` | Git에 포함하지 않을 파일과 폴더를 지정합니다. |
| `app.js` | 상품·장바구니·찜 목록과 화면 이동 및 인증 상태를 처리합니다. |
| `auth-service.js` | Supabase Auth 회원가입, 로그인, 로그아웃, 비밀번호 재설정을 처리합니다. |
| `cart.js` | 장바구니 항목, 수량, 가격 계산을 처리합니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담고 있습니다. |
| `products.json` | 상품 정보를 담고 있습니다. |
| `search.js` | 상품 검색 기능을 처리합니다. |
| `shopping-service.js` | RLS가 적용된 Supabase 테이블에서 회원별 장바구니와 찜 목록을 읽고 저장합니다. |
| `storage.js` | 브라우저에 장바구니와 찜 목록을 저장하고 불러옵니다. |
| `supabase-client.js` | 설정이 입력된 경우에만 공식 Supabase JavaScript SDK를 불러와 연결합니다. |
| `supabase-config.js` | 브라우저에서 사용하는 Supabase Project URL과 Publishable Key 설정 파일입니다. |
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
| `tests/shopping-service.test.mjs` | 회원별 Supabase 조회·저장 및 오류 처리를 검사합니다. |
| `tests/storage.test.mjs` | 장바구니와 찜 목록의 저장·복원을 검사합니다. |

## 저장 데이터 구조

- 비회원 장바구니는 기존 `baram-cart` 키, 찜 목록은 `baram-wishlist` 키에 저장합니다.
- 로그인 회원의 장바구니는 `cart_items`의 `user_id`, `product_id`, `quantity`, `updated_at` 컬럼에 저장합니다.
- 로그인 회원의 찜 목록은 `wishlist_items`의 `user_id`, `product_id`, `created_at` 컬럼에 저장합니다.
- 로그아웃하면 회원 데이터 대신 기존 비회원 localStorage 데이터를 표시합니다. 계정 간 데이터는 Supabase Auth 세션과 RLS로 분리합니다.
- 장바구니에는 `{ "productId": "P01", "quantity": 2 }`처럼 상품 ID와 수량만 저장합니다.
- 찜 목록에는 `["P01", "P03"]`처럼 상품 ID 목록만 저장합니다.
- 상품명과 가격은 `products.json`을 기준으로 표시합니다. DB에는 회원 ID, 상품 ID, 수량만 저장합니다.

## Supabase Auth 설정

1. Supabase 대시보드의 Project Settings에서 Project URL과 Publishable Key를 확인합니다.
2. `supabase-config.js`의 Project URL과 Publishable Key를 실제 값으로 설정합니다.
3. Supabase Auth의 URL Configuration에서 로컬 `http://localhost:8080/**`와 GitHub Pages `https://hyeminee1.github.io/shop/**` 주소를 리다이렉트 허용 목록에 추가합니다.
4. `#signup`, `#login`, `#account` 화면에서 가입·로그인 흐름을 확인합니다. 가입 인증 링크는 마이페이지로, 비밀번호 재설정 링크는 새 비밀번호 화면으로 돌아옵니다.

Project URL과 Publishable Key는 브라우저에 공개되는 설정값입니다. 이 파일에는 Publishable Key만 넣고 `service_role` 또는 secret 키는 절대 넣지 마세요. 사용자 인증은 Supabase Auth가 처리하며, 비밀번호를 앱에 저장하지 않습니다.

빌드 없는 사이트를 유지하기 위해 SDK는 설정이 입력된 경우에만 jsDelivr에서 불러옵니다. 회원 기능을 사용하려면 브라우저에서 인터넷에 연결되어 있어야 합니다.

로그인 시 비회원 데이터와 이전 회원 localStorage 데이터는 자동으로 이전하지 않습니다. 이전 후보가 있으면 마이페이지에서 원하는 데이터만 선택해 병합할 수 있으며, 원본 localStorage는 삭제하지 않습니다. 이미 Supabase에 있는 같은 상품의 장바구니 수량은 그대로 유지합니다.

`upsert`가 동작하려면 두 테이블 모두 `(user_id, product_id)` 조합에 UNIQUE 또는 복합 기본 키가 필요합니다. `wishlist_items.created_at`에는 `now()` 기본값이 필요합니다. RLS 정책에는 로그인한 사용자가 자기 행만 SELECT·INSERT·UPDATE·DELETE 할 수 있어야 합니다. 코드에서는 요청에도 현재 회원의 `user_id`를 지정하고, 테이블 정책은 변경하지 않습니다.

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

테스트는 총 34개입니다.

## 배포

배포 주소: [https://hyeminee1.github.io/shop/](https://hyeminee1.github.io/shop/)

Azure Static Web Apps 설정은 확인 필요합니다. 현재 `.github/workflows`에는 Azure 배포 파일이 없고, 확인되는 `ci.yml`은 GitHub Pages에 저장소 루트(`.`)를 배포합니다. Azure 배포 파일이 없어 아래 값은 모두 확인 필요합니다.

- `app_location`: 확인 필요
- `output_location`: 확인 필요
- `skip_app_build`: 확인 필요

## 장애 사례

[docs/장애보고서_v2.md](docs/장애보고서_v2.md)

## 한계

실제 결제와 주문 접수 기능은 없습니다. 화면에 표시되는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 가격을 다시 계산해야 합니다.
