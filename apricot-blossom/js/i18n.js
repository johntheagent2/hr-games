/* Vietnamese / English interface text. The title and host-typed text are never translated. */
(function (root) {
  'use strict';

  var D = {
    vi: {
      current_prize: 'Giải hiện tại', winners: 'Người trúng giải',
      hint: 'Nhấn vào cây để rung', all_given: 'Đã trao hết giải',
      left: 'Còn {n} trên {total}',
      not_saved: 'Không lưu được tiến trình. Đừng đóng hay tải lại trang.',
      setup: 'Thiết lập', back: 'Về cây mai', participants: 'Người tham gia', load_file: 'Mở tệp .csv hoặc .txt',
      paste_help: 'Mỗi dòng một người. Cột thứ hai (dán từ Excel) là phòng ban hoặc mã nhân viên.',
      list_locked: 'Đã bắt đầu bốc thăm nên danh sách chỉ để xem. “Bốc thăm mới” sẽ mở khóa.',
      count: '{n} người tham gia', count_one: '{n} người tham gia',
      repeated: 'Có dòng trùng nhau hoàn toàn (vẫn được giữ): {names}',
      nameless: 'Đã bỏ qua {n} dòng không có tên.', nameless_one: 'Đã bỏ qua {n} dòng không có tên.',
      bad_file: 'Không đọc được tệp này. Hãy lưu dạng CSV UTF-8 hoặc Unicode Text. Danh sách chưa thay đổi.',
      no_names: 'Tệp không có tên nào. Danh sách chưa thay đổi.',
      ranks: 'Hạng giải và phần thưởng', ranks_help: 'Hạng cao nhất ở trên cùng. Bốc thăm bắt đầu từ hạng thấp nhất. Danh sách dán hoặc mở từ tệp có các cột theo thứ tự: hạng giải, giải, số lượng; hạng cao nhất viết trước.',
      paste_list: 'Dán danh sách', insert: 'Chèn', prize_list: 'Danh sách giải: hạng giải, giải, số lượng',
      no_prizes: 'Không tìm thấy giải nào. Chưa có gì thay đổi.',
      confirm_insert: 'Chèn danh sách này? Toàn bộ hạng giải và giải hiện tại sẽ được thay thế.',
      ranks_locked: 'Đã bắt đầu bốc thăm nên giải thưởng chỉ để xem. “Bốc thăm mới” sẽ mở khóa.',
      add_rank: 'Thêm hạng', add_prize: '+ Thêm giải', rank_name: 'Tên hạng', prize_name: 'Tên giải', qty_name: 'Số lượng',
      rank_up: 'Chuyển hạng lên', rank_down: 'Chuyển hạng xuống', rank_delete: 'Xóa hạng',
      prize_up: 'Chuyển giải lên', prize_down: 'Chuyển giải xuống', prize_delete: 'Xóa giải',
      empty_name: 'Hãy nhập tên', bad_quantity: 'Số nguyên từ 1 đến 999',
      confirm_delete_rank: 'Xóa hạng "{name}" cùng {n} giải trong đó?',
      repeated_prizes: 'Có giải trùng tên trong cùng một hạng (vẫn được giữ tất cả): {names}',
      more_prizes: 'Có {prizes} phần thưởng nhưng chỉ có {people} người tham gia.',
      missing: 'Chưa thể bắt đầu. Còn thiếu: {what}.',
      missing_participants: 'người tham gia', missing_prizes: 'ít nhất một phần thưởng', missing_fields: 'sửa các ô được đánh dấu',
      reveal: 'Công bố', shaking_time: 'Thời gian rung', seconds: '{n} giây', animation: 'Hiệu ứng',
      save_setup: 'Lưu thiết lập', save_setup_title: 'Lưu thiết lập ra tệp', open_setup: 'Mở thiết lập', open_setup_title: 'Mở thiết lập từ tệp',
      setup_file: 'Thiet lap boc tham', replace: 'Thay thế',
      save_blocked: 'Chưa lưu được thiết lập ra tệp: hãy sửa các ô được đánh dấu.',
      bad_setup: 'Không mở được: đây không phải tệp thiết lập hợp lệ. Chưa có gì thay đổi.',
      confirm_open_setup: 'Mở thiết lập từ tệp? Người tham gia, hạng giải, phần thưởng và thời gian rung hiện tại sẽ được thay thế.',
      draw: 'Đợt bốc thăm', new_draw: 'Bốc thăm mới', cancel: 'Hủy', delete: 'Xóa',
      confirm_new_draw: 'Bốc thăm mới? Danh sách người trúng giải sẽ bị xóa. Người tham gia, hạng giải và phần thưởng được giữ nguyên.',
      pool_empty: 'Không còn ai để bốc thăm: mọi người đã trúng giải hoặc bị loại',
      download: 'Tải kết quả', show_board: 'Xem bảng trúng giải', results_file: 'Ket qua boc tham',
      col_rank: 'Hạng giải', col_prize: 'Tên giải', col_name: 'Họ tên', col_id: 'Phòng ban / Mã NV', col_time: 'Thời gian',
      revert_last: 'Thu hồi giải vừa trao', revert_name: 'Thu hồi giải', put_back: 'Cho bốc thăm lại', remove: 'Loại khỏi đợt bốc thăm',
      confirm_revert: 'Thu hồi giải "{prize}" của {name}?',
      other_lang: 'EN', switch_lang: 'Chuyển sang tiếng Anh', fullscreen: 'Toàn màn hình'
    },
    en: {
      current_prize: 'Current prize', winners: 'Winners',
      hint: 'Click the tree to shake it', all_given: 'All prizes given',
      left: '{n} of {total} left',
      not_saved: 'Progress is not being saved. Do not close or reload the page.',
      setup: 'Setup', back: 'Back to the tree', participants: 'Participants', load_file: 'Open a .csv or .txt file',
      paste_help: 'One person per line. A second column (pasted from Excel) is the department or employee ID.',
      list_locked: 'The draw has started, so the list is view-only. New draw unlocks it.',
      count: '{n} participants', count_one: '{n} participant',
      repeated: 'Some rows match exactly (all are kept): {names}',
      nameless: 'Skipped {n} rows without a name.', nameless_one: 'Skipped {n} row without a name.',
      bad_file: 'This file cannot be read. Save it as CSV UTF-8 or Unicode Text. The list is unchanged.',
      no_names: 'The file has no names. The list is unchanged.',
      ranks: 'Ranks and prizes', ranks_help: 'The highest rank is at the top. The draw starts with the lowest. A list has the columns rank, prize, quantity, in that order, with the highest rank first.',
      paste_list: 'Paste a list', insert: 'Insert', prize_list: 'Prize list: rank, prize, quantity',
      no_prizes: 'No prize was found. Nothing has changed.',
      confirm_insert: 'Insert this list? All current ranks and prizes will be replaced.',
      ranks_locked: 'The draw has started, so the prizes are view-only. New draw unlocks them.',
      add_rank: 'Add a rank', add_prize: '+ Add a prize', rank_name: 'Rank name', prize_name: 'Prize name', qty_name: 'Quantity',
      rank_up: 'Move rank up', rank_down: 'Move rank down', rank_delete: 'Delete rank',
      prize_up: 'Move prize up', prize_down: 'Move prize down', prize_delete: 'Delete prize',
      empty_name: 'Enter a name', bad_quantity: 'A whole number from 1 to 999',
      confirm_delete_rank: 'Delete the rank "{name}" and its {n} prize(s)?',
      repeated_prizes: 'Some prizes are listed more than once in a rank (all are kept): {names}',
      more_prizes: 'There are {prizes} prizes but only {people} participants.',
      missing: 'Cannot start yet. Still needed: {what}.',
      missing_participants: 'participants', missing_prizes: 'at least one prize', missing_fields: 'fix the marked fields',
      reveal: 'Reveal', shaking_time: 'Shaking time', seconds: '{n} s', animation: 'Animation',
      save_setup: 'Save setup', save_setup_title: 'Save setup to file', open_setup: 'Load setup', open_setup_title: 'Load setup from file',
      setup_file: 'Draw setup', replace: 'Replace',
      save_blocked: 'The setup cannot be saved to a file yet: fix the marked fields.',
      bad_setup: 'Cannot load: this is not a valid setup file. Nothing has changed.',
      confirm_open_setup: 'Load the setup from this file? The current participants, ranks, prizes and shaking time will be replaced.',
      draw: 'Draw', new_draw: 'New draw', cancel: 'Cancel', delete: 'Delete',
      confirm_new_draw: 'Start a new draw? The winners will be cleared. Participants, ranks and prizes are kept.',
      pool_empty: 'No one is left to draw: everyone has won or been removed',
      download: 'Download results', show_board: 'Show the winners board', results_file: 'Draw results',
      col_rank: 'Rank', col_prize: 'Prize', col_name: 'Name', col_id: 'Department / ID', col_time: 'Time',
      revert_last: 'Revert last', revert_name: 'Revert', put_back: 'Put back in the draw', remove: 'Remove from the draw',
      confirm_revert: 'Take back "{prize}" from {name}?',
      other_lang: 'VI', switch_lang: 'Switch to Vietnamese', fullscreen: 'Full screen'
    }
  };

  var lang = 'vi';

  root.I18n = {
    lang: function () { return lang; },
    set: function (l) { if (l === 'vi' || l === 'en') lang = l; },
    toggle: function () { lang = lang === 'vi' ? 'en' : 'vi'; },
    t: function (key, vars) {
      return D[lang][key].replace(/\{(\w+)\}/g, function (_, v) { return vars[v]; });
    }
  };
})(window);
