import os, pathlib
# Builds src/i18n.v13.mjs: copy fixes from the review panel. Run after /tmp/T.json holds the merged dictionary up to v12.
import json
T = json.load(open('/tmp/T.json'))
N = {}
def S(k, ru, en, vi): N[k] = [ru, en, vi]
def seg(k, idx, ru=None, en=None, vi=None):
    v = [x.split('|') for x in T[k]]
    for j, val in enumerate([ru, en, vi]):
        if val is not None: v[j][idx] = val
    N[k] = ['|'.join(x) for x in v]
def rep(k, pairs):
    v = list(N.get(k, T[k]))
    for j, pr in enumerate(pairs):
        if pr is None: continue
        a, b = pr
        assert a in v[j], (k, j, a)
        v[j] = v[j].replace(a, b)
    N[k] = v

# who runs the SOC and where things are hosted
S('ca4', 'Зависит от модели. В сервисной центр ведет VISAKAI, в собственной сам заказчик. Решения о реагировании в любой модели принимает заказчик, все действия записываются и доступны ему.',
  "It depends on the model. In the managed model VISAKAI runs the center; in the in-house model the client does. In every model the client makes response decisions, and every action is logged and available to the client.",
  'Tùy mô hình. Ở mô hình dịch vụ, VISAKAI vận hành trung tâm; ở mô hình tự vận hành, khách hàng tự vận hành. Ở mọi mô hình, khách hàng quyết định việc ứng phó, mọi thao tác đều được ghi lại và khách hàng có thể kiểm tra.')
S('mo2', 'Решения о реагировании за заказчиком', 'Response decisions stay with the client', 'Khách hàng quyết định việc ứng phó')
S('pr2_t', 'Размещение по выбору заказчика', "Hosting of the client's choice", 'Lưu trữ theo lựa chọn của khách hàng')
S('pr2_p', 'Платформа SOC работает на площадке заказчика. ИТ-продукты размещаются у заказчика или в дата-центре во Вьетнаме, доступ к данным определяет заказчик.',
  "The SOC platform runs on the client's premises. IT products are hosted on the client's premises or in a data center in Vietnam, and the client decides who can access the data.",
  'Nền tảng SOC vận hành tại cơ sở của khách hàng. Sản phẩm CNTT đặt tại cơ sở của khách hàng hoặc trong trung tâm dữ liệu tại Việt Nam; khách hàng quyết định quyền truy cập dữ liệu.')
S('dm1', 'Собственный SOC', 'In-house SOC', 'SOC tự vận hành')
S('dm_p', 'Кто за что отвечает в собственном и сервисном SOC. Гибридная модель сочетает обе.', 'Who is responsible for what in an in-house and a managed SOC. The hybrid model combines the two.', 'Ai chịu trách nhiệm việc gì trong SOC tự vận hành và SOC dịch vụ. Mô hình lai kết hợp cả hai.')
S('dm_note', 'Платформа хранит и обрабатывает данные локально и не обращается к внешним ресурсам, в том числе к серверам VISAKAI. Данные об угрозах поступают только через подключения, которые разрешил заказчик.',
  'The platform stores and processes data locally and makes no calls to external resources, including VISAKAI servers. Threat data arrives only through connections the client has allowed.',
  'Nền tảng lưu trữ và xử lý dữ liệu cục bộ, không gọi tới tài nguyên bên ngoài, kể cả máy chủ của VISAKAI. Dữ liệu về mối đe dọa chỉ đi vào qua các kết nối do khách hàng cho phép.')
S('rq5p', 'Системы с государственной тайной остаются в контуре заказчика, работы в них ведут допущенные заказчиком специалисты.',
  "Systems holding state secrets stay inside the client's perimeter, and only specialists cleared by the client work on them.",
  'Hệ thống chứa bí mật nhà nước nằm trong phạm vi của khách hàng, chỉ chuyên gia được khách hàng cho phép mới làm việc trên đó.')
S('ns_a2p', 'Реагирование 24/7 и отчетность для значимых систем ведомств и госкомпаний', '24/7 response and reporting for critical systems of agencies and state-owned enterprises', 'Ứng phó 24/7 và báo cáo cho hệ thống quan trọng của cơ quan và doanh nghiệp nhà nước')
# rights to the software
S('sv_p', 'Виртуализация, хранение данных, виртуальные рабочие места, почта, чаты и видеовстречи от VISAKAI. Права на продукты принадлежат VISAKAI, интерфейс, документация и поддержка на вьетнамском языке.',
  'Virtualization, data storage, virtual desktops, mail, chats and video meetings from VISAKAI. VISAKAI owns the rights to the products; the interface, documentation and support are in Vietnamese.',
  'Ảo hóa, lưu trữ dữ liệu, máy trạm ảo, thư điện tử, nhắn tin và họp video từ VISAKAI. VISAKAI sở hữu quyền đối với sản phẩm; giao diện, tài liệu và hỗ trợ bằng tiếng Việt.')
S('pl_partner', 'Ядро платформы разработано VISAKAI, права на все продукты принадлежат VISAKAI. Интерфейс, документация и поддержка на вьетнамском языке.',
  'The platform core is developed by VISAKAI, and VISAKAI owns the rights to all products. The interface, documentation and support are in Vietnamese.',
  'Lõi nền tảng do VISAKAI phát triển, VISAKAI sở hữu quyền đối với mọi sản phẩm. Giao diện, tài liệu và hỗ trợ bằng tiếng Việt.')
S('pqf3', 'Права у VISAKAI, документация на вьетнамском', 'Rights held by VISAKAI, documentation in Vietnamese', 'VISAKAI nắm quyền, tài liệu bằng tiếng Việt')
S('wy4p', 'Права на решения принадлежат VISAKAI, документация и поддержка на вьетнамском языке. Национальные алгоритмы встраиваются в гибридные схемы.',
  'VISAKAI owns the rights to the solutions; documentation and support are in Vietnamese. National algorithms can be built into hybrid schemes.',
  'VISAKAI sở hữu quyền đối với giải pháp; tài liệu và hỗ trợ bằng tiếng Việt. Thuật toán quốc gia có thể tích hợp vào cơ chế lai.')
# sources and vendor names
S('ib_src', 'Источник: Ponemon Institute, исследование стоимости утечек данных, 2025.', 'Source: Ponemon Institute, Cost of a Data Breach study, 2025.', 'Nguồn: Ponemon Institute, nghiên cứu chi phí rò rỉ dữ liệu, 2025.')
S('k_src', 'Источники: Национальная ассоциация кибербезопасности Вьетнама, отчет за 2025 год; международный индекс готовности к киберугрозам, 2025.',
  'Sources: National Cybersecurity Association of Vietnam, 2025 report; international Cybersecurity Readiness Index, 2025.',
  'Nguồn: Hiệp hội An ninh mạng quốc gia, báo cáo năm 2025; Chỉ số sẵn sàng an ninh mạng quốc tế, 2025.')
S('k4', 'организаций не имеют штатных специалистов по кибербезопасности', 'of organizations have no dedicated cybersecurity staff', 'tổ chức không có nhân sự an ninh mạng chuyên trách')
seg('d_f', 2, 'Клиенты для настольных и мобильных ОС, доступ из браузера', 'Clients for desktop and mobile operating systems, plus browser access', 'Ứng dụng cho hệ điều hành máy tính, di động và truy cập qua trình duyệt')
S('vf1p', 'Настольные и мобильные ОС, браузер', 'Desktop and mobile operating systems, browser', 'Hệ điều hành máy tính, di động, trình duyệt')
seg('mc_l', 4, 'Приложения для настольных и мобильных ОС', 'Apps for desktop and mobile operating systems', 'Ứng dụng cho hệ điều hành máy tính và di động')
S('cn8s', 'Скрипты, SSH', 'Scripts, SSH', 'Script, SSH')
rep('pp1l', [('IPsec и OpenVPN', 'IPsec и TLS VPN'), ('IPsec and OpenVPN', 'IPsec and TLS VPN'), ('IPsec và OpenVPN', 'IPsec và TLS VPN')])
# post-quantum: consistent timing and correct claims
S('pq_cta_p', 'За 6-10 недель составим карту криптографии, еще за 4-8 недель подготовим дорожную карту и бюджет перехода.',
  'In 6-10 weeks we map your cryptography; in another 4-8 weeks we prepare the migration roadmap and budget.',
  'Trong 6-10 tuần, chúng tôi lập bản đồ mật mã; thêm 4-8 tuần để chuẩn bị lộ trình và ngân sách chuyển đổi.')
S('fs4', 'Криптографическая инвентаризация', 'Cryptographic inventory', 'Kiểm kê mật mã')
S('tk2s', 'Вся организация, 1,5-4 года', 'Whole organization, 1.5-4 years', 'Toàn tổ chức, 1,5-4 năm')
S('rk_typ', 'Подставьте свои значения: срок секретности данных, срок перехода и ожидаемый год появления квантового компьютера.',
  'Enter your own values: how long data must stay secret, how long migration takes, and when you expect a quantum computer.',
  'Hãy nhập giá trị của bạn: thời hạn giữ bí mật dữ liệu, thời gian chuyển đổi và năm dự kiến có máy tính lượng tử.')
S('pd_p', 'Помимо криптографии, в портфеле есть алгоритмы для оптимизации, ускорения расчетов и распределения нагрузки. Эффект для ваших задач проверяем на ваших данных в пилоте.',
  'Beyond cryptography, the portfolio includes algorithms for optimization, faster computation and load distribution. We check the effect on your tasks with your own data in a pilot.',
  'Ngoài mật mã, danh mục còn có các thuật toán tối ưu hóa, tăng tốc tính toán và phân phối tải. Hiệu quả cho bài toán của bạn được kiểm tra trên dữ liệu của bạn trong giai đoạn thí điểm.')
S('pd2p', 'Задачи с огромным числом вариантов: маршруты, расписания, загрузка сетей и мощностей. Алгоритмы находят решения, близкие к оптимальным, там, где полный перебор не успевает.',
  'Problems with a vast number of options: routes, schedules, network and capacity loading. The algorithms find near-optimal solutions where exhaustive search runs out of time.',
  'Bài toán có số phương án khổng lồ: tuyến đường, lịch trình, tải mạng và công suất. Thuật toán tìm ra lời giải gần tối ưu khi việc duyệt toàn bộ không kịp.')
S('cg1p', 'Алгоритм Шора взламывает их полностью, как только появится достаточно мощный квантовый компьютер.', "Shor's algorithm breaks them outright once a large enough quantum computer exists.", 'Thuật toán Shor phá vỡ hoàn toàn khi có máy tính lượng tử đủ mạnh.')
S('cg2p', 'Алгоритм Гровера вдвое сокращает эффективную длину ключа: у AES-256 остается 128 бит стойкости, этого достаточно.',
  "Grover's algorithm halves the effective key length: AES-256 keeps 128-bit strength, which is enough.",
  'Thuật toán Grover giảm một nửa độ dài khóa hiệu dụng: AES-256 vẫn còn độ mạnh 128 bit, như vậy là đủ.')
S('qb_h', 'Для взлома нужно все меньше кубитов', 'Fewer and fewer qubits are needed to break it', 'Số qubit cần để phá mã ngày càng ít')
S('qb_p', 'Оценка числа кубитов, нужных для взлома RSA-2048, за шесть лет снизилась более чем в 20 раз.', 'The estimated number of qubits needed to break RSA-2048 fell more than twentyfold in six years.', 'Ước tính số qubit cần để phá RSA-2048 đã giảm hơn 20 lần trong sáu năm.')
rep('rk_p', [('хранится и будет расшифрован, когда появится машина', 'может быть расшифрован, когда появится достаточно мощный квантовый компьютер'), None, None])
S('dl_h', 'Сроки: 2030 для критических систем, 2035 для большинства остальных', 'Deadlines: 2030 for critical systems, 2035 for most others', 'Mốc thời gian: 2030 cho hệ thống trọng yếu, 2035 cho phần lớn hệ thống còn lại')
S('vn_note', 'Государство контролирует алгоритмы, реализацию, оборудование и проверку. Создается пилотная линия квантового распределения ключей между Ханоем и Хошимином. Криптографические продукты поставляются в порядке, установленном законодательством Вьетнама о гражданской криптографии.',
  'The state controls algorithms, implementation, hardware and verification. A quantum key distribution pilot line between Hanoi and Ho Chi Minh City is being built. Cryptographic products are supplied in the manner set by Vietnamese law on civil cryptography.',
  'Nhà nước kiểm soát thuật toán, triển khai, phần cứng và kiểm định. Tuyến thí điểm phân phối khóa lượng tử giữa Hà Nội và TP. Hồ Chí Minh đang được xây dựng. Sản phẩm mật mã được cung cấp theo quy định của pháp luật Việt Nam về mật mã dân sự.')
S('qk1s', 'Программная защита на любой линии', 'Software protection on any link', 'Bảo vệ bằng phần mềm trên mọi tuyến')
S('qk2s', 'Физическая защита на выбранных линиях', 'Physical protection on selected links', 'Bảo vệ vật lý trên các tuyến được chọn')
S('pp2n2', 'км: на этом расстоянии ключ вырабатывается со скоростью десятки кбит/с', 'km: at this distance keys are generated at tens of kbit/s', 'km: ở khoảng cách này, khóa được tạo với tốc độ hàng chục kbit/s')
S('sd_hyb', 'Сначала гибрид: классический и постквантовый алгоритмы в одном соединении. Соединение остается защищенным, если устоит хотя бы один из них.', T['sd_hyb'][1], T['sd_hyb'][2])
S('wy1p', 'Специалисты команды работают с постквантовыми механизмами с 2019 года.', 'Our specialists have worked on post-quantum mechanisms since 2019.', 'Chuyên gia của đội ngũ làm việc với cơ chế hậu lượng tử từ năm 2019.')
# claims that read like guarantees
S('sb_lead', 'SOC (Security Operations Center) следит за событиями в подключенных системах организации и автоматически реагирует на типовые атаки по сценариям, которые утвердили вы. Разворачиваем центр на вашей площадке, данные остаются во Вьетнаме.',
  "A SOC (Security Operations Center) watches events across the organization's connected systems and responds to routine attacks automatically, following playbooks you have approved. We deploy the center on your premises, and the data stays in Vietnam.",
  'SOC (trung tâm điều hành an ninh mạng, Security Operations Center) theo dõi sự kiện trong các hệ thống được kết nối của tổ chức và tự động ứng phó với các cuộc tấn công thông thường theo kịch bản bạn đã phê duyệt. Chúng tôi triển khai trung tâm tại cơ sở của bạn, dữ liệu ở lại Việt Nam.')
S('w2p', 'Ищет уязвимости и слабые настройки, чтобы их закрыли до атаки.', 'Looks for vulnerabilities and weak settings so they can be fixed before an attack.', 'Tìm lỗ hổng và cấu hình yếu để khắc phục trước khi bị tấn công.')
S('w3p', 'Изолирует затронутые системы, чтобы ограничить распространение атаки.', 'Isolates affected systems to limit the spread of an attack.', 'Cô lập hệ thống bị ảnh hưởng để hạn chế tấn công lan rộng.')
S('ss_lead', 'Ищем слабые места в защите, помогаем при инцидентах и обучаем сотрудников. Каждую услугу можно заказать отдельно или собрать в программу на год.',
  'We look for weak spots in your defenses, help during incidents and train your staff. Each service can be ordered on its own or combined into a yearly program.',
  'Chúng tôi tìm điểm yếu trong hệ thống phòng thủ, hỗ trợ khi có sự cố và đào tạo nhân viên. Có thể đặt riêng từng dịch vụ hoặc gộp thành chương trình theo năm.')
S('ml7', 'Контролирует передачу конфиденциальных данных за пределы организации.', 'Controls the transfer of confidential data outside the organization.', 'Kiểm soát việc chuyển dữ liệu nhạy cảm ra ngoài tổ chức.')
S('bd1p', 'Модули собираются из готовых блоков в веб-интерфейсе.', 'Modules are assembled from ready-made blocks in a web interface.', 'Mô-đun được lắp ghép từ các khối có sẵn trên giao diện web.')
S('ic_p', 'Все, что нужно аналитику, собрано до того, как он откроет карточку. В этом примере сценарий отрабатывает за четыре минуты.',
  'Everything the analyst needs is gathered before the card is opened. In this example the playbook runs in four minutes.',
  'Mọi thứ chuyên viên cần đã được thu thập trước khi họ mở thẻ. Trong ví dụ này, kịch bản hoàn tất trong bốn phút.')
S('tco3p', 'Среда разворачивается за часы, обновления выходят по общему графику.', 'The environment is deployed in hours, and updates follow one shared schedule.', 'Môi trường được triển khai trong vài giờ, bản cập nhật theo một lịch chung.')
S('mig_h', 'Переход волнами, рядом с текущей средой', 'Migration in waves, alongside the current environment', 'Chuyển đổi theo từng đợt, song song với môi trường hiện tại')
S('cs_now_p', 'Атак становится меньше, но страдает от них все больше организаций. Многим не хватает людей и инструментов, чтобы отвечать своими силами.',
  'There are fewer attacks, yet a growing share of organizations is harmed by them. Many lack the people and tools to respond on their own.',
  'Số vụ tấn công giảm, nhưng tỷ lệ tổ chức chịu thiệt hại lại tăng. Nhiều tổ chức thiếu nhân lực và công cụ để tự ứng phó.')
rep('tr_p', [('Большинство инцидентов начинается', 'Многие инциденты начинаются'), ('Most incidents start', 'Many incidents start'), ('Phần lớn sự cố bắt đầu', 'Nhiều sự cố bắt đầu')])
S('ca2', 'Обычно нет. Типовые инциденты платформа закрывает автоматически, специалисты подключаются к сложным случаям. Обучение команды заказчика входит в проект.',
  "Usually not. The platform closes routine incidents automatically, and specialists step in for complex cases. Training the client's team is part of the project.",
  'Thường là không. Nền tảng tự động xử lý các sự cố thông thường, chuyên gia tham gia khi có trường hợp phức tạp. Đào tạo đội ngũ của khách hàng nằm trong dự án.')
S('a6', 'Переобучение небольшое: логика и термины близки привычным средствам управления виртуализацией. Курс для администраторов входит в проект.',
  'Retraining is minor: the logic and terms are close to familiar virtualization management tools. An administrator course is part of the project.',
  'Việc đào tạo lại không nhiều: logic và thuật ngữ gần với công cụ quản lý ảo hóa quen thuộc. Khóa học cho quản trị viên nằm trong dự án.')
S('tco2p', 'Весь стек ведет одна команда администраторов.', 'One team of administrators runs the whole stack.', 'Một đội quản trị viên vận hành toàn bộ nền tảng.')
# figures with a year
S('it_sc_p', 'На 2026 год платформа работает в транспортной системе, где 1 250 хостов обслуживают 285 станций, в инфраструктуре регионального правительства и в здравоохранении.',
  "As of 2026 the platform runs in a transport system where 1,250 hosts serve 285 stations, in a regional government's infrastructure and in healthcare.",
  'Tính đến năm 2026, nền tảng vận hành trong hệ thống giao thông với 1.250 máy chủ phục vụ 285 nhà ga, trong hạ tầng của chính quyền khu vực và trong y tế.')
S('tco_n', 'ниже стоимость владения по сравнению с аналогичными решениями, оценка VISAKAI для типовой конфигурации, 2026', 'lower cost of ownership than comparable solutions, VISAKAI estimate for a typical configuration, 2026', 'chi phí sở hữu thấp hơn so với giải pháp tương đương, ước tính của VISAKAI cho cấu hình điển hình, 2026')
S('n2', 'классов средств защиты подключаются к платформе SOC', 'classes of security tools connect to the SOC platform', 'nhóm công cụ bảo mật kết nối với nền tảng SOC')
S('nums_src', 'Данные VISAKAI, ноябрь 2026 года.', 'VISAKAI data, November 2026.', 'Số liệu của VISAKAI, tháng 11 năm 2026.')
# prices
S('sample', 'Цены без НДС при оплате за год. Точный расчет готовит менеджер.', 'Prices exclude VAT, billed annually. A manager prepares the exact quote.', 'Giá chưa gồm VAT, thanh toán theo năm. Nhân viên kinh doanh sẽ gửi báo giá chính xác.')
S('r3a', 'Ежемесячно: за пользователя, ядро или терабайт', 'Monthly: per user, core or terabyte', 'Hằng tháng: theo người dùng, lõi hoặc terabyte')
S('est_bundle_n', 'Выбраны несколько продуктов: применена цена пакета.', 'Several products selected: bundle price applied.', 'Đã chọn nhiều sản phẩm: áp dụng giá gói.')
# order of work, timing, procurement
S('cs_tm_p', 'Сроки типовые и уточняются после обследования. Аудит и усиление идут отдельными этапами, если они нужны.', 'These are typical timeframes, refined after the assessment. Audit and hardening are separate stages when needed.', 'Đây là thời gian điển hình, được điều chỉnh sau khảo sát. Đánh giá và tăng cường bảo mật là các giai đoạn riêng khi cần.')
S('pr_t3', 'Пилот за 4-6 недель, центр за 3-6 месяцев', 'Pilot in 4-6 weeks, center in 3-6 months', 'Thí điểm trong 4-6 tuần, trung tâm trong 3-6 tháng')
S('ca6', 'Бюджет считается после экспресс-оценки, когда известны контур и состав систем. Экспресс-оценка занимает 1-2 недели и оформляется отдельным договором. По ее итогам вы получаете состав работ и смету для технического задания закупки.',
  'The budget is calculated after a rapid assessment, once the scope and systems are known. The assessment takes 1-2 weeks under a separate contract. It gives you the scope of work and an estimate for the procurement specification.',
  'Ngân sách được tính sau khi đánh giá nhanh, khi đã rõ phạm vi và các hệ thống. Việc đánh giá mất 1-2 tuần theo hợp đồng riêng. Kết quả gồm phạm vi công việc và dự toán cho hồ sơ mời thầu.')
S('tk_note', 'Каждый этап оплачивается отдельно, результат остается у заказчика, даже если он не продолжит работу.', 'Each phase is paid for separately, and its deliverable stays with the client even if they do not continue.', 'Mỗi giai đoạn được thanh toán riêng, kết quả thuộc về khách hàng kể cả khi không tiếp tục.')
S('cs_cta_p', 'Специалисты разберут вашу задачу и предложат контур первого этапа.', 'Our specialists will go through your task and outline the first stage.', 'Các chuyên gia sẽ phân tích nhiệm vụ của bạn và đề xuất phạm vi giai đoạn đầu.')
S('fs_p', 'Сначала техническая встреча на 60-90 минут с вашими командами безопасности и ИТ. Результат каждого шага остается у вас.', 'Start with a 60-90 minute technical meeting with your security and IT teams. The deliverable of every step stays with you.', 'Bắt đầu bằng buổi làm việc kỹ thuật 60-90 phút với đội bảo mật và CNTT. Kết quả của mỗi bước thuộc về bạn.')
S('pi_h', 'Пилоты и стартовые проекты', 'Pilots and starter projects', 'Thí điểm và dự án khởi đầu')
S('pi_p', 'У каждого пилота заранее согласованы контур и критерии успеха.', 'Every pilot has an agreed scope and success criteria.', 'Mỗi thí điểm có phạm vi và tiêu chí thành công được thống nhất trước.')
S('pl_cta_h', 'Выберем пилот под вашу задачу', "Let's choose a pilot for your task", 'Cùng chọn thí điểm phù hợp với nhiệm vụ của bạn')
S('fs2', 'Пилот платформы SOAR', 'SOAR platform pilot', 'Thí điểm nền tảng SOAR')
S('f_ok_p', 'Инженер направления свяжется с вами и предложит время встречи. После встречи вы получите письмо с контуром первого этапа, сроками и порядком расчета бюджета.',
  'An engineer from the relevant team will contact you and propose a meeting time. After the meeting you will receive an email outlining the first stage, the timeline and how the budget will be calculated.',
  'Kỹ sư phụ trách sẽ liên hệ và đề xuất thời gian gặp. Sau buổi gặp, bạn sẽ nhận email nêu phạm vi giai đoạn đầu, tiến độ và cách tính ngân sách.')
S('how_p', 'От первой встречи до сопровождения у проекта один руководитель со стороны VISAKAI.', 'From the first meeting through to support, the project has one VISAKAI project manager.', 'Từ buổi làm việc đầu tiên đến hỗ trợ vận hành, dự án có một quản lý dự án phía VISAKAI.')
S('dcc_p', 'От выбора площадки до сопровождения у проекта один руководитель со стороны VISAKAI.', 'From site selection through to support, the project has one VISAKAI project manager.', 'Từ chọn địa điểm đến hỗ trợ vận hành, dự án có một quản lý dự án phía VISAKAI.')
# projects
S('p1_r', 'Платформа SOAR связала межсетевые экраны, SIEM и EDR банка в один контур реагирования, типовые инциденты закрываются по сценариям.',
  "The SOAR platform connected the bank's firewalls, SIEM and EDR into a single response loop, and routine incidents are handled by playbooks.",
  'Nền tảng SOAR kết nối tường lửa, SIEM và EDR của ngân hàng thành một vòng ứng phó, sự cố thông thường được xử lý theo kịch bản.')
S('p5_r', 'Модель оценки контрагентов сократила ручные проверки на 40%.', 'The counterparty scoring model cut manual checks by 40%.', 'Mô hình đánh giá đối tác giảm 40% khối lượng kiểm tra thủ công.')
S('pr_c3', 'Решения уже работают вместе в действующем SOC банка', "The solutions already work together in a bank's operating SOC", 'Các giải pháp đã vận hành cùng nhau tại SOC đang hoạt động của một ngân hàng')
S('md_prj', 'Проекты VISAKAI в кибербезопасности, дата-центрах, постквантовой криптографии и финансовой инфраструктуре.', 'VISAKAI projects in cybersecurity, data centers, post-quantum cryptography and financial infrastructure.', 'Các dự án của VISAKAI về an ninh mạng, trung tâm dữ liệu, mật mã hậu lượng tử và hạ tầng tài chính.')
# words and headings
S('cy_dir_h', 'Три вида работ', 'Three kinds of work', 'Ba loại công việc')
S('pm_h', 'Четырнадцать модулей в трех группах', 'Fourteen modules in three groups', 'Mười bốn mô-đun trong ba nhóm')
S('pd_h', 'Четыре области применения', 'Four areas of application', 'Bốn lĩnh vực ứng dụng')
S('pqf2', 'Четыре области применения', 'Four areas of application', 'Bốn lĩnh vực ứng dụng')
S('uu_h', 'Где применяются наши беспилотные системы', 'Where our unmanned systems are used', 'Nơi ứng dụng hệ thống bay không người lái của chúng tôi')
S('as_h', 'Что проверяем при тестировании на проникновение', 'What we check in penetration testing', 'Chúng tôi kiểm tra gì khi kiểm thử xâm nhập')
S('ly2_note', 'Мы отвечаем за проектирование, интеграцию, настройку и эксплуатацию всех уровней.', 'We are responsible for the design, integration, tuning and operation of every layer.', 'Chúng tôi chịu trách nhiệm thiết kế, tích hợp, tinh chỉnh và vận hành mọi lớp.')
S('fl4p', 'Сценарии закрывают типовые инциденты, остальные специалисты расследуют на графе связей.', 'Playbooks close routine incidents; analysts investigate the rest on the link graph.', 'Kịch bản xử lý sự cố thông thường; chuyên viên điều tra phần còn lại trên đồ thị liên kết.')
S('cy_o5p', 'Центры ведомств подключаются к национальному центру', 'Agency centers connect to the national center', 'Trung tâm của các cơ quan kết nối với trung tâm quốc gia')
S('st_p', 'Продукты спроектированы для совместной работы и управляются из одного места. Начать можно с любого продукта.', 'The products are designed to work together and are managed from one place. You can start with any one of them.', 'Các sản phẩm được thiết kế để hoạt động cùng nhau và quản lý từ một nơi. Có thể bắt đầu với bất kỳ sản phẩm nào.')
S('c1', 'Площадка и требования', 'Site and requirements', 'Địa điểm và yêu cầu')
S('ns_pr5', 'Охват: министерства, провинции, госкомпании и значимые системы', 'Coverage: ministries, provinces, state-owned enterprises and critical information systems', 'Phạm vi: bộ, ngành, địa phương, doanh nghiệp nhà nước và hệ thống thông tin quan trọng')
S('faq_p', 'Другие вопросы о продуктах можно задать по адресу contact@visak.ai.', 'Other questions about the products can be sent to contact@visak.ai.', 'Các câu hỏi khác về sản phẩm xin gửi tới contact@visak.ai.')
S('sec_h', 'Безопасность во всех продуктах', 'Security across all products', 'Bảo mật trong mọi sản phẩm')
S('q_users', 'Число пользователей Mail, Link и VDI', 'Number of Mail, Link and VDI users', 'Số người dùng Mail, Link và VDI')
S('q_cores', 'Число физических ядер для VISAKAI Virt', 'Number of physical cores for VISAKAI Virt', T['q_cores'][2])
S('q_tb', 'Объем VISAKAI Storage, ТБ', 'VISAKAI Storage capacity, TB', 'Dung lượng VISAKAI Storage, TB')
S('fl_consent', 'Даю согласие на обработку персональных данных', T['fl_consent'][1], T['fl_consent'][2])
S('send', 'Отправить запрос', 'Send request', 'Gửi yêu cầu')
S('crumbs', 'Навигационная цепочка', 'Breadcrumb', 'Đường dẫn trang')
# national SOC: wording of Decision 1875
S('ns_arch_h', 'Из чего собираем национальный SOC', 'What the national SOC is built from', 'Các thành phần của SOC quốc gia')
S('ns_arch_p', 'Решение № 1875/QĐ-TTg утвердило рамочную архитектуру национальной кибербезопасности. Ее центральный компонент, национальная платформа управления кибербезопасностью, отвечает за мониторинг, координацию и единое руководство реагированием. Ниже классы решений, из которых мы ее собираем. Все они подключаются к одной платформе как модули.',
  'Decision No. 1875/QĐ-TTg approved the National Cybersecurity Architecture Framework. Its central component, the national cybersecurity operations platform, handles monitoring, coordination and unified incident response command. Below are the classes of solutions we build it from. All of them connect to one platform as modules.',
  'Quyết định số 1875/QĐ-TTg ban hành Khung kiến trúc an ninh mạng quốc gia. Thành phần trung tâm là nền tảng điều hành an ninh mạng quốc gia, đảm nhiệm giám sát, điều phối và chỉ huy ứng phó sự cố thống nhất. Dưới đây là các nhóm giải pháp chúng tôi dùng để xây dựng nền tảng này. Tất cả kết nối vào một nền tảng dưới dạng mô-đun.')
S('ns_lead', 'Национальная платформа управления кибербезопасностью по решению № 1875/QĐ-TTg, или национальный SOC. Она сводит данные SOC министерств, провинций и госкомпаний, видит кампании, которые затрагивают несколько ведомств, и управляет реагированием при крупном инциденте.',
  'The national cybersecurity operations platform under Decision No. 1875/QĐ-TTg, or the national SOC. It brings together data from the SOCs of ministries, provinces and state-owned enterprises, spots campaigns that target several agencies at once, and coordinates the response to a major incident.',
  'Nền tảng điều hành an ninh mạng quốc gia theo Quyết định số 1875/QĐ-TTg, hay SOC quốc gia. Nền tảng tổng hợp dữ liệu từ SOC của các bộ, ngành, địa phương và doanh nghiệp nhà nước, phát hiện các chiến dịch nhắm vào nhiều cơ quan và điều phối ứng phó khi có sự cố lớn.')
S('sb_ns_p', 'Решение № 1875/QĐ-TTg ставит в центр национальной архитектуры кибербезопасности национальную платформу управления. SOC министерств, провинций и госкомпаний подключаются к ней и обмениваются данными по единым стандартам.',
  'Decision No. 1875/QĐ-TTg puts a national operations platform at the center of the national cybersecurity architecture. SOCs of ministries, provinces and state-owned enterprises connect to it and exchange data under common standards.',
  'Quyết định số 1875/QĐ-TTg đặt nền tảng điều hành quốc gia làm trung tâm của kiến trúc an ninh mạng quốc gia. SOC của các bộ, ngành, địa phương và doanh nghiệp nhà nước kết nối và trao đổi dữ liệu theo tiêu chuẩn chung.')
S('nat_p', 'Решение № 1875/QĐ-TTg закрепляет архитектуру национальной кибербезопасности с национальной платформой управления. Центры ведомств, провинций и госкомпаний подключаются к ней по мере готовности.',
  'Decision No. 1875/QĐ-TTg sets out a national cybersecurity architecture built around a national operations platform. SOCs of agencies, provinces and state-owned enterprises connect to it as they become ready.',
  'Quyết định số 1875/QĐ-TTg xác lập kiến trúc an ninh mạng quốc gia với nền tảng điều hành quốc gia. SOC của các bộ, ngành, địa phương và doanh nghiệp nhà nước kết nối khi sẵn sàng.')
S('ns_k3p', 'Помогаем создать учебный центр при университете, чтобы готовить аналитиков для национального центра и центров ведомств.', 'We help set up a training center at a university to prepare analysts for the national center and agency centers.', 'Hỗ trợ xây dựng trung tâm đào tạo tại trường đại học để chuẩn bị chuyên viên phân tích cho trung tâm quốc gia và trung tâm các cơ quan.')
# unmanned systems
seg('uu4l', 1, 'Перехват специальным беспилотником', 'Interception by a dedicated drone', None)
rep('utd2', [('наведение перехватчика на нарушителя', 'вывод перехватчика к постороннему беспилотнику'), ('guiding the interceptor to the intruder', 'bringing the interceptor to an unauthorized drone'), ('dẫn UAV đánh chặn đến thiết bị xâm nhập', 'đưa UAV đánh chặn đến UAV xâm nhập trái phép')])
rep('uav_p', [('у нас собственные.', 'у нас собственные. Поставки и полеты выполняются по разрешениям, которых требует законодательство Вьетнама.'), ('are our own.', 'are our own. Deliveries and flights are carried out under the permits required by Vietnamese law.'), ('tự phát triển.', 'tự phát triển. Việc cung cấp và bay được thực hiện theo giấy phép mà pháp luật Việt Nam yêu cầu.')])
# home
S('hero_p', 'Вьетнамская технологическая компания. Строим центры мониторинга кибербезопасности для государства и бизнеса, проектируем и строим дата-центры, внедряем постквантовую защиту и беспилотные системы. Разрабатываем собственные ИТ-продукты.',
  'A Vietnamese technology company. We build cybersecurity monitoring centers for government and business, design and build data centers, and deploy post-quantum protection and unmanned systems. We develop our own IT products.',
  'Công ty công nghệ Việt Nam. Chúng tôi xây dựng trung tâm giám sát an ninh mạng cho nhà nước và doanh nghiệp, thiết kế và xây dựng trung tâm dữ liệu, triển khai bảo vệ hậu lượng tử và hệ thống bay không người lái. Chúng tôi phát triển các sản phẩm CNTT riêng.')
S('hm3', 'Данные заказчика остаются во Вьетнаме', 'Client data stays in Vietnam', 'Dữ liệu khách hàng ở lại Việt Nam')

out = ['// v13: copy fixes from the review panel (consistency, sources, claims, wording). Order: ru, en, vi.', 'export default {']
out += [f'{k}:{json.dumps(v, ensure_ascii=False)},' for k, v in N.items()]
out[-1] = out[-1].rstrip(',')
out.append('};')
open(str(pathlib.Path(__file__).resolve().parents[1] / 'src/i18n.v13.mjs'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(len(N), 'keys')
