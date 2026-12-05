package model.sync {
	import flash.display.*;
	import flash.events.*;
	import flash.media.*;
	import flash.utils.*;
	import flash.net.*;
	
	public class SongEvent {
		
		public var position: Number;
		public var notes: Array;
		public var lyric: String;
		
		public function SongEvent(position: Number, notes: Array, lyric: String)
		{	
			this.position = position;
			this.notes = notes;
			this.lyric = lyric;
		}
		
	}
}