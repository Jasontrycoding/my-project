#!/bin/bash
cd "$(dirname "$0")"

echo "🔨 正在构建..."
npx taro build --type h5 2>&1 | tail -5

HTML="dist/index.html"
if [ -f "$HTML" ]; then
  if ! grep -q 'js/app.js' "$HTML"; then
    sed -i '' 's|</head>|  <link rel="stylesheet" href="/css/app.css" />\n</head>|' "$HTML"
    sed -i '' 's|</body>|  <script src="/js/232.js"></script>\n  <script src="/js/app.js"></script>\n</body>|' "$HTML"
    echo "📝 已注入资源引用"
  fi
else
  cp index.html "$HTML"
  sed -i '' 's|</head>|  <link rel="stylesheet" href="/css/app.css" />\n</head>|' "$HTML"
  sed -i '' 's|</body>|  <script src="/js/232.js"></script>\n  <script src="/js/app.js"></script>\n</body>|' "$HTML"
  echo "📝 已从模板生成 index.html"
fi

echo "🚀 启动服务: http://localhost:8080"
python3 -m http.server 8080 -d dist &
PID=$!
sleep 1
open http://localhost:8080

echo "按 Ctrl+C 停止服务器"
trap "kill $PID 2>/dev/null; echo '已停止'" INT
wait $PID
