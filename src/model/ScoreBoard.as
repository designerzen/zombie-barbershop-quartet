package model 

{

	public class ScoreBoard
	{
		private var user:Player;
		private var scoreMultiplier:Number = 1;
		
		public function get player():Player
		{ 
			return user;
		}
		
		public function set player( p:Player ):Player
		{ 
			user = p;
		}
		
		public function get score():Number 
		{
			return user.score;
		}
		
		private var runningTotal:Number = 0;
		
		
		public function ScoreBoard( player:Player ) 
		{
			trace("Score Board Initialised : "+runningTotal );
		}
		
		public function add( points:Number ):void
		{
			user.score += points*user.advantage;
		}
		
		public function subtract n( points:Number ):void
		{
			user.score -= points*user.advantage;
		}
	}

}